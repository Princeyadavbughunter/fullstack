package com.college.restaurant;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByBookedBy(String bookedBy);
    List<Reservation> findByStatus(String status);
}
