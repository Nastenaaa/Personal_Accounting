package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.HouseholdMemberDto;
import app.personal_accounting.models.requests.CreateHouseholdMemberRequest;
import app.personal_accounting.models.responses.PageResponse;
import app.personal_accounting.services.HouseholdMembersService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/households/{householdId}/members")
@PreAuthorize("isAuthenticated()")
public class HouseholdMembersController {
    private final HouseholdMembersService service;
    public HouseholdMembersController(HouseholdMembersService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<PageResponse<HouseholdMemberDto>> list(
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
    public ResponseEntity<HouseholdMemberDto> add(@PathVariable Long householdId, @Valid @RequestBody CreateHouseholdMemberRequest req) {
        var dto = service.add(householdId, req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/households/" + householdId + "/members/" + dto.userId()))
                .body(dto);
    }

    @PutMapping("/{userId}")
    public ResponseEntity<HouseholdMemberDto> update(@PathVariable Long householdId, @PathVariable Long userId, @RequestBody RoleBody body) {
        return ResponseEntity.ok(service.updateRole(householdId, userId, body.role));
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> remove(@PathVariable Long householdId, @PathVariable Long userId) {
        service.remove(householdId, userId);
        return ResponseEntity.noContent().build();
    }

    public static class RoleBody { public String role; }
}

