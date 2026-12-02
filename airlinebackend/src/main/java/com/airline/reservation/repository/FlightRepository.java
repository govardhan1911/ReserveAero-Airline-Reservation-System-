package com.airline.reservation.repository;

import com.airline.reservation.model.Flight;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FlightRepository extends JpaRepository<Flight, Long> {

    @Query("""
            select f from Flight f
            where lower(f.origin) = lower(:origin)
              and lower(f.destination) = lower(:destination)
              and f.departureTime >= :from and f.departureTime < :to
            order by f.departureTime
            """)
    List<Flight> search(@Param("origin") String origin,
                        @Param("destination") String destination,
                        @Param("from") LocalDateTime from,
                        @Param("to") LocalDateTime to);

    List<Flight> findByDepartureTimeAfterOrderByDepartureTime(LocalDateTime after);

    @Query("select distinct f.origin from Flight f")
    List<String> findOrigins();

    @Query("select distinct f.destination from Flight f")
    List<String> findDestinations();

    /** Locks the flight row so changes to its seats happen one at a time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select f from Flight f where f.id = :id")
    Optional<Flight> findForUpdate(@Param("id") Long id);
}
