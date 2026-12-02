package com.airline.reservation.controller;

import com.airline.reservation.dto.Dtos.FlightResponse;
import com.airline.reservation.dto.Dtos.SeatMapResponse;
import com.airline.reservation.service.FlightService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/flights")
public class FlightController {

    private final FlightService flights;

    public FlightController(FlightService flights) {
        this.flights = flights;
    }

    @GetMapping("/search")
    public List<FlightResponse> search(
            @RequestParam("origin") String origin,
            @RequestParam("destination") String destination,
            @RequestParam("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return flights.search(origin, destination, date);
    }

    @GetMapping("/cities")
    public List<String> cities() {
        return flights.cities();
    }

    @GetMapping("/{id}/seats")
    public SeatMapResponse seats(@PathVariable("id") Long id) {
        return flights.seatMap(id);
    }
}
