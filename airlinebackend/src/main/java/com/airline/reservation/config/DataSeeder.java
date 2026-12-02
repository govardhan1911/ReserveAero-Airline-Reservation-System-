package com.airline.reservation.config;

import com.airline.reservation.model.Flight;
import com.airline.reservation.model.User;
import com.airline.reservation.repository.FlightRepository;
import com.airline.reservation.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the admin account and sample flights for the next 30 days on an empty database. */
@Component
public class DataSeeder implements CommandLineRunner {

    private record Route(String number, String from, String to, int hour, int minutes, int fare) {
    }

    private static final List<Route> ROUTES = List.of(
            new Route("NA101", "Mumbai", "Delhi", 6, 135, 5200),
            new Route("NA102", "Delhi", "Mumbai", 18, 135, 5350),
            new Route("NA201", "Pune", "Bengaluru", 9, 90, 3900),
            new Route("NA202", "Bengaluru", "Pune", 20, 90, 4050),
            new Route("NA301", "Nashik", "Delhi", 11, 120, 4600),
            new Route("NA302", "Delhi", "Nashik", 15, 120, 4700),
            new Route("NA401", "Mumbai", "Goa", 14, 75, 3100),
            new Route("NA402", "Goa", "Mumbai", 17, 75, 3200),
            new Route("NA501", "Mumbai", "Delhi", 21, 135, 4800));

    private final UserRepository users;
    private final FlightRepository flights;
    private final PasswordEncoder encoder;
    private final String adminEmail;
    private final String adminPassword;

    public DataSeeder(UserRepository users, FlightRepository flights, PasswordEncoder encoder,
                      @Value("${app.admin.email}") String adminEmail,
                      @Value("${app.admin.password}") String adminPassword) {
        this.users = users;
        this.flights = flights;
        this.encoder = encoder;
        this.adminEmail = adminEmail.toLowerCase();
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (!users.existsByEmail(adminEmail)) {
            users.save(new User("Admin", adminEmail, encoder.encode(adminPassword), User.Role.ADMIN));
        }
        if (flights.count() > 0) return;

        List<Flight> sample = new ArrayList<>();
        for (int day = 1; day <= 180; day++) {
            {
                LocalDate date = LocalDate.now().plusDays(day);
                for (Route r : ROUTES) {
                    Flight f = new Flight();
                    f.setFlightNumber(r.number());
                    f.setOrigin(r.from());
                    f.setDestination(r.to());
                    f.setDepartureTime(date.atTime(LocalTime.of(r.hour(), 0)));
                    f.setArrivalTime(date.atTime(LocalTime.of(r.hour(), 0)).plusMinutes(r.minutes()));
                    f.setPrice(BigDecimal.valueOf(r.fare()));
                    f.setTotalSeats(60);
                    sample.add(f);
                }
            }
            flights.saveAll(sample);
        }
    }
}
