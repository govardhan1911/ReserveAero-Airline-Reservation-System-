package com.airline.reservation.service;

import com.airline.reservation.dto.Dtos.FlightRequest;
import com.airline.reservation.dto.Dtos.FlightResponse;
import com.airline.reservation.dto.Dtos.SeatMapResponse;
import com.airline.reservation.exception.ApiException;
import com.airline.reservation.model.Flight;
import com.airline.reservation.repository.BookingRepository;
import com.airline.reservation.repository.FlightRepository;
import com.airline.reservation.repository.TicketRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.TreeSet;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class FlightService {

    /** Flight times are stored as Indian local time. */
    public static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");
    private static final BigDecimal BUSINESS_MULTIPLIER = new BigDecimal("2.2");

    private final FlightRepository flights;
    private final TicketRepository tickets;
    private final BookingRepository bookings;

    public FlightService(FlightRepository flights, TicketRepository tickets, BookingRepository bookings) {
        this.flights = flights;
        this.tickets = tickets;
        this.bookings = bookings;
    }

    public static BigDecimal businessPrice(BigDecimal economy) {
        return economy.multiply(BUSINESS_MULTIPLIER).setScale(2, RoundingMode.HALF_UP);
    }

    public List<FlightResponse> search(String origin, String destination, LocalDate date) {
        LocalDateTime start = date.atStartOfDay();
        LocalDateTime now = LocalDateTime.now(ZONE);
        return flights.search(origin.trim(), destination.trim(), start, start.plusDays(1)).stream()
                .filter(f -> f.getDepartureTime().isAfter(now))
                .map(this::toResponse)
                .toList();
    }

    public List<String> cities() {
        return Stream.concat(flights.findOrigins().stream(), flights.findDestinations().stream())
                .collect(java.util.stream.Collectors.toCollection(TreeSet::new))
                .stream().toList();
    }

    public SeatMapResponse seatMap(Long id) {
        Flight flight = find(id);
        return new SeatMapResponse(toResponse(flight), Flight.SEATS_PER_ROW, Flight.BUSINESS_ROWS,
                tickets.findTakenSeats(id));
    }

    public List<FlightResponse> upcoming() {
        return flights.findByDepartureTimeAfterOrderByDepartureTime(LocalDateTime.now(ZONE)).stream()
                .map(this::toResponse)
                .toList();
    }

    public FlightResponse create(FlightRequest request) {
        Flight flight = new Flight();
        apply(flight, request);
        return toResponse(flights.save(flight));
    }

    public FlightResponse update(Long id, FlightRequest request) {
        Flight flight = flights.findForUpdate(id).orElseThrow(this::notFound);
        boolean seatWouldDisappear = tickets.findTakenSeats(id).stream()
                .anyMatch(seat -> rowOf(seat) > request.totalSeats() / Flight.SEATS_PER_ROW);
        if (seatWouldDisappear) {
            throw new ApiException(HttpStatus.CONFLICT, "Booked seats exist beyond the new seat count");
        }
        apply(flight, request);
        return toResponse(flight);
    }

    public void delete(Long id) {
        Flight flight = flights.findForUpdate(id).orElseThrow(this::notFound);
        if (bookings.existsByFlightId(id)) {
            throw new ApiException(HttpStatus.CONFLICT, "This flight has bookings, so it cannot be deleted");
        }
        flights.delete(flight);
    }

    public FlightResponse toResponse(Flight f) {
        int available = f.getTotalSeats() - tickets.findTakenSeats(f.getId()).size();
        return new FlightResponse(f.getId(), f.getFlightNumber(), f.getOrigin(), f.getDestination(),
                f.getDepartureTime(), f.getArrivalTime(), f.getPrice(), businessPrice(f.getPrice()),
                f.getTotalSeats(), available);
    }

    public static int rowOf(String seat) {
        return Integer.parseInt(seat.substring(0, seat.length() - 1));
    }

    private Flight find(Long id) {
        return flights.findById(id).orElseThrow(this::notFound);
    }

    private ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "Flight not found");
    }

    private void apply(Flight flight, FlightRequest r) {
        if (r.origin().trim().equalsIgnoreCase(r.destination().trim())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Origin and destination must be different");
        }
        if (!r.arrivalTime().isAfter(r.departureTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Arrival must be after departure");
        }
        if (r.totalSeats() % Flight.SEATS_PER_ROW != 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Total seats must be a multiple of 6");
        }
        flight.setFlightNumber(r.flightNumber().trim().toUpperCase());
        flight.setOrigin(r.origin().trim());
        flight.setDestination(r.destination().trim());
        flight.setDepartureTime(r.departureTime());
        flight.setArrivalTime(r.arrivalTime());
        flight.setPrice(r.price());
        flight.setTotalSeats(r.totalSeats());
    }
}
