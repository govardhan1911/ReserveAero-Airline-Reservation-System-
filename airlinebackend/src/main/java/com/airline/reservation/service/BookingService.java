package com.airline.reservation.service;

import com.airline.reservation.dto.Dtos.BookingRequest;
import com.airline.reservation.dto.Dtos.BookingResponse;
import com.airline.reservation.dto.Dtos.Passenger;
import com.airline.reservation.exception.ApiException;
import com.airline.reservation.model.Booking;
import com.airline.reservation.model.Flight;
import com.airline.reservation.model.User;
import com.airline.reservation.repository.BookingRepository;
import com.airline.reservation.repository.FlightRepository;
import com.airline.reservation.repository.TicketRepository;
import com.airline.reservation.repository.UserRepository;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
// READ_COMMITTED so that, after waiting for the flight lock, we see seats booked meanwhile.
@Transactional(isolation = Isolation.READ_COMMITTED)
public class BookingService {

    private static final String PNR_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();

    private final BookingRepository bookings;
    private final FlightRepository flights;
    private final TicketRepository tickets;
    private final UserRepository users;
    private final FlightService flightService;

    public BookingService(BookingRepository bookings, FlightRepository flights, TicketRepository tickets,
                          UserRepository users, FlightService flightService) {
        this.bookings = bookings;
        this.flights = flights;
        this.tickets = tickets;
        this.users = users;
        this.flightService = flightService;
    }

    public BookingResponse book(String email, BookingRequest request) {
        User user = users.findByEmail(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Please log in again"));
        Flight flight = flights.findForUpdate(request.flightId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Flight not found"));
        if (!flight.getDepartureTime().isAfter(LocalDateTime.now(FlightService.ZONE))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This flight has already departed");
        }

        Set<String> taken = new HashSet<>(tickets.findTakenSeats(flight.getId()));
        int rows = flight.getTotalSeats() / Flight.SEATS_PER_ROW;
        Booking booking = new Booking(newPnr(), user, flight, LocalDateTime.now(FlightService.ZONE));
        BigDecimal total = BigDecimal.ZERO;

        for (Passenger p : request.passengers()) {
            int row = FlightService.rowOf(p.seatNumber());
            if (row > rows) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Seat " + p.seatNumber() + " does not exist");
            }
            // add() returns false if the seat is already taken or repeated in this request
            if (!taken.add(p.seatNumber())) {
                throw new ApiException(HttpStatus.CONFLICT, "Seat " + p.seatNumber() + " is not available");
            }
            booking.addTicket(p.name().trim(), p.seatNumber());
            // The price is always worked out on the server.
            total = total.add(row <= Flight.BUSINESS_ROWS
                    ? FlightService.businessPrice(flight.getPrice())
                    : flight.getPrice());
        }
        booking.setTotalPrice(total);
        return toResponse(bookings.save(booking));
    }

    public List<BookingResponse> mine(String email) {
        return bookings.findByUserEmailOrderByBookedAtDesc(email).stream().map(this::toResponse).toList();
    }

    public List<BookingResponse> all() {
        return bookings.findAllByOrderByBookedAtDesc().stream().map(this::toResponse).toList();
    }

    public BookingResponse cancel(String email, Long id) {
        Booking booking = bookings.findById(id)
                // Someone else's booking looks the same as a missing one.
                .filter(b -> b.getUser().getEmail().equals(email))
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        if (booking.getStatus() == Booking.Status.CANCELLED) {
            throw new ApiException(HttpStatus.CONFLICT, "This booking is already cancelled");
        }
        if (!booking.getFlight().getDepartureTime().isAfter(LocalDateTime.now(FlightService.ZONE))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This flight has already departed");
        }
        booking.cancel();
        return toResponse(booking);
    }

    private String newPnr() {
        String pnr;
        do {
            StringBuilder b = new StringBuilder();
            for (int i = 0; i < 6; i++) b.append(PNR_CHARS.charAt(random.nextInt(PNR_CHARS.length())));
            pnr = b.toString();
        } while (bookings.existsByPnr(pnr));
        return pnr;
    }

    private BookingResponse toResponse(Booking b) {
        List<Passenger> passengers = b.getTickets().stream()
                .map(t -> new Passenger(t.getPassengerName(), t.getSeatNumber()))
                .toList();
        return new BookingResponse(b.getId(), b.getPnr(), b.getStatus().name(), b.getTotalPrice(),
                b.getBookedAt(), b.getUser().getEmail(), flightService.toResponse(b.getFlight()), passengers);
    }
}
