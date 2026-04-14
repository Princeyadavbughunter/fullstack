package com.college.restaurant;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationRepository reservationRepository;
    private final TableRepository tableRepository;
    private final UserRepository userRepository;

    public ReservationController(ReservationRepository reservationRepository,
                                  TableRepository tableRepository,
                                  UserRepository userRepository) {
        this.reservationRepository = reservationRepository;
        this.tableRepository = tableRepository;
        this.userRepository = userRepository;
    }

    // User: get my reservations
    @GetMapping("/my")
    public List<Reservation> getMyReservations(Authentication auth) {
        return reservationRepository.findByBookedBy(auth.getName());
    }

    // User: book a table (status = PENDING)
    @PostMapping
    public ResponseEntity<?> book(@RequestBody Map<String, Object> body, Authentication auth) {
        Long tableId = Long.valueOf(body.get("tableId").toString());
        Optional<RestaurantTable> tableOpt = tableRepository.findById(tableId);

        if (tableOpt.isEmpty() || !tableOpt.get().isAvailable()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Table not available"));
        }

        RestaurantTable table = tableOpt.get();
        table.setAvailable(false);
        tableRepository.save(table);

        Reservation reservation = new Reservation();
        reservation.setCustomerName(body.get("customerName").toString());
        reservation.setPhone(body.get("phone").toString());
        reservation.setDate(body.get("date").toString());
        reservation.setTime(body.get("time").toString());
        reservation.setGuests(Integer.parseInt(body.get("guests").toString()));
        reservation.setTable(table);
        reservation.setStatus("PENDING");
        reservation.setBookedBy(auth.getName());

        reservationRepository.save(reservation);
        return ResponseEntity.ok(reservation);
    }

    // User: cancel own reservation
    @DeleteMapping("/{id}")
    public ResponseEntity<?> cancel(@PathVariable Long id, Authentication auth) {
        Optional<Reservation> resOpt = reservationRepository.findById(id);
        if (resOpt.isPresent()) {
            Reservation res = resOpt.get();
            // only the owner or admin can cancel
            String username = auth.getName();
            User user = userRepository.findByUsername(username).orElse(null);
            if (res.getBookedBy().equals(username) || (user != null && "ADMIN".equals(user.getRole()))) {
                RestaurantTable table = res.getTable();
                table.setAvailable(true);
                tableRepository.save(table);
                reservationRepository.deleteById(id);
                return ResponseEntity.ok(Map.of("message", "Reservation cancelled"));
            }
            return ResponseEntity.status(403).body(Map.of("message", "Not allowed"));
        }
        return ResponseEntity.notFound().build();
    }

    // Admin: get all reservations
    @GetMapping("/all")
    public ResponseEntity<?> getAll(Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElse(null);
        if (user == null || !"ADMIN".equals(user.getRole())) {
            return ResponseEntity.status(403).body(Map.of("message", "Admin only"));
        }
        return ResponseEntity.ok(reservationRepository.findAll());
    }

    // Admin: get pending reservations
    @GetMapping("/pending")
    public ResponseEntity<?> getPending(Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElse(null);
        if (user == null || !"ADMIN".equals(user.getRole())) {
            return ResponseEntity.status(403).body(Map.of("message", "Admin only"));
        }
        return ResponseEntity.ok(reservationRepository.findByStatus("PENDING"));
    }

    // Admin: confirm reservation
    @PutMapping("/{id}/confirm")
    public ResponseEntity<?> confirm(@PathVariable Long id, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElse(null);
        if (user == null || !"ADMIN".equals(user.getRole())) {
            return ResponseEntity.status(403).body(Map.of("message", "Admin only"));
        }
        Optional<Reservation> resOpt = reservationRepository.findById(id);
        if (resOpt.isEmpty()) return ResponseEntity.notFound().build();

        Reservation res = resOpt.get();
        res.setStatus("CONFIRMED");
        reservationRepository.save(res);
        return ResponseEntity.ok(Map.of("message", "Reservation confirmed"));
    }

    // Admin: reject reservation (table becomes available again)
    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable Long id, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElse(null);
        if (user == null || !"ADMIN".equals(user.getRole())) {
            return ResponseEntity.status(403).body(Map.of("message", "Admin only"));
        }
        Optional<Reservation> resOpt = reservationRepository.findById(id);
        if (resOpt.isEmpty()) return ResponseEntity.notFound().build();

        Reservation res = resOpt.get();
        res.setStatus("REJECTED");
        reservationRepository.save(res);

        // table available again
        RestaurantTable table = res.getTable();
        table.setAvailable(true);
        tableRepository.save(table);

        return ResponseEntity.ok(Map.of("message", "Reservation rejected"));
    }
}
