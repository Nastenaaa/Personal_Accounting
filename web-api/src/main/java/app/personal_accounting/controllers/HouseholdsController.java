package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.HouseholdDto;
import app.personal_accounting.models.requests.CreateHouseholdRequest;
import app.personal_accounting.models.requests.UpdateHouseholdRequest;
import app.personal_accounting.models.responses.PageResponse;
import app.personal_accounting.services.HouseholdService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/households")
@PreAuthorize("isAuthenticated()")
public class HouseholdsController {
    private final HouseholdService service;
    public HouseholdsController(HouseholdService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<PageResponse<HouseholdDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) String q
    ) {
        var data = service.list(page, size, sort, q);
        var resp = new PageResponse<>(data.getTotalElements(), data.getNumber(), data.getSize(), data.getContent());
        return ResponseEntity.ok(resp);
    }

    @PostMapping
    public ResponseEntity<HouseholdDto> create(@Valid @RequestBody CreateHouseholdRequest req) {
        var dto = service.create(req);
        return ResponseEntity.status(HttpStatus.CREATED).location(URI.create("/api/households/" + dto.id())).body(dto);
    }

    @GetMapping("/{id}")
    public ResponseEntity<HouseholdDto> get(@PathVariable Long id) { return ResponseEntity.ok(service.get(id)); }

    @PutMapping("/{id}")
    public ResponseEntity<HouseholdDto> update(@PathVariable Long id, @Valid @RequestBody UpdateHouseholdRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

