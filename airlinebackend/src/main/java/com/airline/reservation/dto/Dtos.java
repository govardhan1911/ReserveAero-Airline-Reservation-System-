package com.airline.reservation.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/** Request and response bodies of the REST API. */
public final class Dtos {

    private Dtos() { }

    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 64, message = "must be 8 to 64 characters") String password) { }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) { }

    public record AuthResponse(String token, String name, String email, String role) { }

    public record FlightRequest(
            @NotBlank @Size(max = 10) String flightNumber,
            @NotBlank String origin,
            @NotBlank String destination,
            @NotNull @Future LocalDateTime departureTime,
            @NotNull LocalDateTime arrivalTime,
            @NotNull @Positive @Digits(integer = 7, fraction = 2) BigDecimal price,
            @Min(24) @Max(300) int totalSeats) { }

    public record FlightResponse(
            Long id, String flightNumber, String origin, String destination,
            LocalDateTime departureTime, LocalDateTime arrivalTime,
            BigDecimal price, BigDecimal businessPrice, int totalSeats, int availableSeats) { }

    public record SeatMapResponse(
            FlightResponse flight, int seatsPerRow, int businessRows, List<String> takenSeats) { }

    public record Passenger(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Pattern(regexp = "[1-9][0-9]?[A-F]") String seatNumber) { }

    public record BookingRequest(
            @NotNull Long flightId,
            @NotEmpty @Size(max = 6, message = "up to 6 passengers per booking")
            List<@Valid Passenger> passengers) { }

    public record BookingResponse(
            Long id, String pnr, String status, BigDecimal totalPrice, LocalDateTime bookedAt,
            String bookedBy, FlightResponse flight, List<Passenger> passengers) { }
}
