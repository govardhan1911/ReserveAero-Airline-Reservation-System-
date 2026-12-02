package com.airline.reservation.model;

import jakarta.persistence.*;

/**
 * One passenger in one seat.
 * The unique key on (flight_id, active_seat) makes the database itself reject a double booking.
 * Cancelling sets active_seat to NULL, and MySQL allows many NULLs in a unique key.
 */
@Entity
@Table(name = "tickets",
        uniqueConstraints = @UniqueConstraint(columnNames = {"flight_id", "active_seat"}))
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Booking booking;

    @Column(name = "flight_id", nullable = false)
    private Long flightId;

    @Column(nullable = false)
    private String passengerName;

    @Column(nullable = false, length = 5)
    private String seatNumber;

    @Column(name = "active_seat", length = 5)
    private String activeSeat;

    protected Ticket() { }

    Ticket(Booking booking, String passengerName, String seatNumber) {
        this.booking = booking;
        this.flightId = booking.getFlight().getId();
        this.passengerName = passengerName;
        this.seatNumber = seatNumber;
        this.activeSeat = seatNumber;
    }

    void releaseSeat() { activeSeat = null; }

    public String getPassengerName() { return passengerName; }
    public String getSeatNumber() { return seatNumber; }
}
