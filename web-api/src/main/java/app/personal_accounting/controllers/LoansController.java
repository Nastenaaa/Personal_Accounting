package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.LoanDto;
import app.personal_accounting.models.requests.CreateLoanRequest;
import app.personal_accounting.models.requests.UpdateLoanRequest;
import app.personal_accounting.models.responses.PageResponse;
import app.personal_accounting.services.LoanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/loans")
@PreAuthorize("isAuthenticated()")
public class LoansController {

    private final LoanService service;

    public LoansController(LoanService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<PageResponse<LoanDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) Long accountId
    ) {
        var data = service.list(page, size, sort, accountId);
        var resp = new PageResponse<>(data.getTotalElements(), data.getNumber(), data.getSize(), data.getContent());
        return ResponseEntity.ok(resp);
    }

    @PostMapping
    public ResponseEntity<LoanDto> create(@Valid @RequestBody CreateLoanRequest req) {
        var dto = service.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/loans/" + dto.id()))
                .body(dto);
    }

    @GetMapping("/{id}")
    public ResponseEntity<LoanDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.get(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LoanDto> update(@PathVariable Long id, @Valid @RequestBody UpdateLoanRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

