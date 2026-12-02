package com.airline.reservation.controller;

import com.airline.reservation.dto.Dtos.BookingResponse;
import com.airline.reservation.dto.Dtos.FlightRequest;
import com.airline.reservation.dto.Dtos.FlightResponse;
import com.airline.reservation.service.BookingService;
import com.airline.reservation.service.FlightService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final FlightService flights;
    private final BookingService bookings;

    public AdminController(FlightService flights, BookingService bookings) {
        this.flights = flights;
        this.bookings = bookings;
    }

    @GetMapping("/flights")
    public List<FlightResponse> list() {
        return flights.upcoming();
    }

    @PostMapping("/flights")
    @ResponseStatus(HttpStatus.CREATED)
    public FlightResponse create(@Valid @RequestBody FlightRequest request) {
        return flights.create(request);
    }

    @PutMapping("/flights/{id}")
    public FlightResponse update(@PathVariable("id") Long id, @Valid @RequestBody FlightRequest request) {
        return flights.update(id, request);
    }

    @DeleteMapping("/flights/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") Long id) {
        flights.delete(id);
    }

    @GetMapping("/bookings")
    public List<BookingResponse> allBookings() {
        return bookings.all();
    }
}
