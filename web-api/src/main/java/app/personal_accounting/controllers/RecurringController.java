package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.RecurringRuleDto;
import app.personal_accounting.models.dtos.TransactionPreviewDto;
import app.personal_accounting.models.requests.CreateRecurringRuleRequest;
import app.personal_accounting.models.requests.UpdateRecurringRuleRequest;
import app.personal_accounting.models.responses.PageResponse;
import app.personal_accounting.services.RecurringService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/recurring")
@PreAuthorize("isAuthenticated()")
public class RecurringController {

    private final RecurringService service;

    public RecurringController(RecurringService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<PageResponse<RecurringRuleDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Boolean active
    ) {
        var data = service.list(page, size, sort, accountId, categoryId, active);
        var resp = new PageResponse<>(data.getTotalElements(), data.getNumber(), data.getSize(), data.getContent());
        return ResponseEntity.ok(resp);
    }

    @PostMapping
    public ResponseEntity<RecurringRuleDto> create(@Valid @RequestBody CreateRecurringRuleRequest req) {
        var dto = service.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/recurring/" + dto.id()))
                .body(dto);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RecurringRuleDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.get(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecurringRuleDto> update(@PathVariable Long id, @Valid @RequestBody UpdateRecurringRuleRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/activate")
    public ResponseEntity<RecurringRuleDto> activate(@PathVariable Long id) {
        return ResponseEntity.ok(service.activate(id));
    }

    @PostMapping("/{id}/deactivate")
    public ResponseEntity<RecurringRuleDto> deactivate(@PathVariable Long id) {
        return ResponseEntity.ok(service.deactivate(id));
    }

    @PostMapping("/preview")
    public ResponseEntity<List<TransactionPreviewDto>> preview(@RequestBody PreviewRequest req) {
        return ResponseEntity.ok(service.preview(req.rule, req.from, req.to));
    }

    public static class PreviewRequest {
        public CreateRecurringRuleRequest rule;
        public LocalDate from;
        public LocalDate to;
    }
}

