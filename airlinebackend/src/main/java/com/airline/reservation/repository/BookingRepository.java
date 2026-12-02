package com.airline.reservation.repository;

import com.airline.reservation.model.Booking;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserEmailOrderByBookedAtDesc(String email);
    List<Booking> findAllByOrderByBookedAtDesc();
    boolean existsByFlightId(Long flightId);
    boolean existsByPnr(String pnr);
}
