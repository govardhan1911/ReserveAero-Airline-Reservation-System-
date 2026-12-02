package com.airline.reservation.controller;

import com.airline.reservation.dto.Dtos.BookingRequest;
import com.airline.reservation.dto.Dtos.BookingResponse;
import com.airline.reservation.service.BookingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookings;

    public BookingController(BookingService bookings) {
        this.bookings = bookings;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse book(Authentication user, @Valid @RequestBody BookingRequest request) {
        return bookings.book(user.getName(), request);
    }

    @GetMapping("/mine")
    public List<BookingResponse> mine(Authentication user) {
        return bookings.mine(user.getName());
    }

    @PostMapping("/{id}/cancel")
    public BookingResponse cancel(Authentication user, @PathVariable("id") Long id) {
        return bookings.cancel(user.getName(), id);
    }
}
