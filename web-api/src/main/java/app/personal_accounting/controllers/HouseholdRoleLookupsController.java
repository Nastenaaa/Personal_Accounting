package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.HouseholdRoleDto;
import app.personal_accounting.repositories.HouseholdRoleRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/lookups")
@PreAuthorize("isAuthenticated()")
public class HouseholdRoleLookupsController {

    private final HouseholdRoleRepository householdRoles;

    public HouseholdRoleLookupsController(HouseholdRoleRepository householdRoles) {
        this.householdRoles = householdRoles;
    }

    @GetMapping("/household-roles")
    public ResponseEntity<List<HouseholdRoleDto>> getHouseholdRoles() {
        var items = householdRoles.findAll().stream()
                .map(e -> new HouseholdRoleDto(e.getCode(), e.getName()))
                .toList();
        return ResponseEntity.ok(items);
    }
}


