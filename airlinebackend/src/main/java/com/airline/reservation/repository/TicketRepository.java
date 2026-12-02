package com.airline.reservation.repository;

import com.airline.reservation.model.Ticket;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @Query("select t.activeSeat from Ticket t where t.flightId = :flightId and t.activeSeat is not null")
    List<String> findTakenSeats(@Param("flightId") Long flightId);
}
