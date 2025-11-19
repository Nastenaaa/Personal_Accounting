package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.HouseholdGoalDto;
import app.personal_accounting.models.requests.CreateHouseholdGoalRequest;
import app.personal_accounting.models.requests.UpdateHouseholdGoalRequest;
import app.personal_accounting.models.responses.PageResponse;
import app.personal_accounting.services.HouseholdGoalsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/households/{householdId}/goals")
@PreAuthorize("isAuthenticated()")
public class HouseholdGoalsController {
    private final HouseholdGoalsService service;
    public HouseholdGoalsController(HouseholdGoalsService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<PageResponse<HouseholdGoalDto>> list(
            @PathVariable Long householdId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort
    ) {
        var data = service.list(householdId, page, size, sort);
        var resp = new PageResponse<>(data.getTotalElements(), data.getNumber(), data.getSize(), data.getContent());
        return ResponseEntity.ok(resp);
    }

    @PostMapping
    public ResponseEntity<HouseholdGoalDto> create(@PathVariable Long householdId, @Valid @RequestBody CreateHouseholdGoalRequest req) {
        var dto = service.create(householdId, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/households/" + householdId + "/goals/" + dto.id()))
                .body(dto);
    }

    @GetMapping("/{id}")
    public ResponseEntity<HouseholdGoalDto> get(@PathVariable Long householdId, @PathVariable Long id) {
        return ResponseEntity.ok(service.get(householdId, id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HouseholdGoalDto> update(@PathVariable Long householdId, @PathVariable Long id, @Valid @RequestBody UpdateHouseholdGoalRequest req) {
        return ResponseEntity.ok(service.update(householdId, id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long householdId, @PathVariable Long id) {
        service.delete(householdId, id);
        return ResponseEntity.noContent().build();
    }
}

