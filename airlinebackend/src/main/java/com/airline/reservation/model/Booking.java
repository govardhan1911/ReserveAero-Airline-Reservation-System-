package com.airline.reservation.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bookings")
public class Booking {

    public enum Status { CONFIRMED, CANCELLED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 6)
    private String pnr;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    private Flight flight;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Status status = Status.CONFIRMED;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    @Column(nullable = false)
    private LocalDateTime bookedAt;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL)
    private List<Ticket> tickets = new ArrayList<>();

    protected Booking() { }

    public Booking(String pnr, User user, Flight flight, LocalDateTime bookedAt) {
        this.pnr = pnr;
        this.user = user;
        this.flight = flight;
        this.bookedAt = bookedAt;
    }

    public void addTicket(String passengerName, String seatNumber) {
        tickets.add(new Ticket(this, passengerName, seatNumber));
    }

    /** Marks the booking cancelled and frees its seats. */
    public void cancel() {
        status = Status.CANCELLED;
        tickets.forEach(Ticket::releaseSeat);
    }

    public Long getId() { return id; }
    public String getPnr() { return pnr; }
    public User getUser() { return user; }
    public Flight getFlight() { return flight; }
    public Status getStatus() { return status; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public LocalDateTime getBookedAt() { return bookedAt; }
    public List<Ticket> getTickets() { return tickets; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
}
