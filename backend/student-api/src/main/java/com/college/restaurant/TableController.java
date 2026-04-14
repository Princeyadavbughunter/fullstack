package com.college.restaurant;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tables")
public class TableController {

    private final TableRepository tableRepository;

    public TableController(TableRepository tableRepository) {
        this.tableRepository = tableRepository;
    }

    @GetMapping
    public List<RestaurantTable> getAll() {
        return tableRepository.findAll();
    }

    @GetMapping("/available")
    public List<RestaurantTable> getAvailable() {
        return tableRepository.findByAvailableTrue();
    }

    @PostMapping
    public RestaurantTable addTable(@RequestBody RestaurantTable table) {
        return tableRepository.save(table);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTable(@PathVariable Long id) {
        tableRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Table deleted"));
    }
}
