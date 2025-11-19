package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.AccountDto;
import app.personal_accounting.models.dtos.AccountStatsDto;
import app.personal_accounting.models.requests.CreateAccountRequest;
import app.personal_accounting.models.requests.UpdateAccountRequest;
import app.personal_accounting.models.requests.UpdateAccountHouseholdRequest;
import app.personal_accounting.models.responses.PageResponse;
import app.personal_accounting.services.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/accounts")
@PreAuthorize("isAuthenticated()")
public class AccountsController {

    private final AccountService service;

    public AccountsController(AccountService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<PageResponse<AccountDto>> list(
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
    public ResponseEntity<AccountDto> create(@Valid @RequestBody CreateAccountRequest req) {
        var dto = service.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/accounts/" + dto.id()))
                .body(dto);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.get(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AccountDto> update(@PathVariable Long id, @Valid @RequestBody UpdateAccountRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @PatchMapping("/{id}/household")
    public ResponseEntity<AccountDto> updateHousehold(@PathVariable Long id, @Valid @RequestBody UpdateAccountHouseholdRequest req) {
        return ResponseEntity.ok(service.updateHousehold(id, req.getHouseholdId()));
    }

    @DeleteMapping("/{id}/household")
    public ResponseEntity<AccountDto> detachHousehold(@PathVariable Long id) {
        return ResponseEntity.ok(service.detachHousehold(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/stats")
    public ResponseEntity<AccountStatsDto> stats(
            @PathVariable Long id,
            @RequestParam(required = false) LocalDate dateFrom,
            @RequestParam(required = false) LocalDate dateTo
    ) {
        return ResponseEntity.ok(service.stats(id, dateFrom, dateTo));
    }
}
