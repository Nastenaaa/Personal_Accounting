package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.TransactionDto;
import app.personal_accounting.models.requests.CreateTransactionRequest;
import app.personal_accounting.models.requests.UpdateTransactionRequest;
import app.personal_accounting.models.responses.TransactionsPageResponse;
import app.personal_accounting.services.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URI;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@PreAuthorize("isAuthenticated()")
public class TransactionsController {

    private final TransactionService service;

    public TransactionsController(TransactionService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<TransactionsPageResponse<TransactionDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String categoryType,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo,
            @RequestParam(required = false) String amountMin,
            @RequestParam(required = false) String amountMax,
            @RequestParam(required = false) String q
    ) {
        var data = service.list(page, size, sort, accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
        var totals = service.totals(accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
        var resp = new TransactionsPageResponse<TransactionDto>(
                data.getTotalElements(),
                data.getNumber(),
                data.getSize(),
                data.getContent(),
                totals
        );
        return ResponseEntity.ok(resp);
    }

    @PostMapping
    public ResponseEntity<TransactionDto> create(@Valid @RequestBody CreateTransactionRequest req) {
        var dto = service.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/transactions/" + dto.id()))
                .body(dto);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.get(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TransactionDto> update(@PathVariable Long id, @Valid @RequestBody UpdateTransactionRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/export", produces = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    public ResponseEntity<byte[]> export(
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String categoryType,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo,
            @RequestParam(required = false) String amountMin,
            @RequestParam(required = false) String amountMax,
            @RequestParam(required = false) String q
    ) {
        byte[] bytes = service.exportExcel(accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=transactions.xlsx");
        return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<java.util.Map<String, Integer>> importExcel(@RequestParam("file") MultipartFile file) {
        int imported = service.importExcel(file);
        return ResponseEntity.ok(java.util.Map.of("imported", imported));
    }

    @PostMapping(value = "/{id}/attachments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<app.personal_accounting.models.dtos.AttachmentDto>> uploadAttachments(
            @PathVariable Long id,
            @RequestParam("files") List<MultipartFile> files) {
        var atts = service.addAttachments(id, files);
        return ResponseEntity.ok(atts);
    }

    @DeleteMapping("/{id}/attachments/{attachmentId}")
    public ResponseEntity<Void> deleteAttachment(@PathVariable Long id, @PathVariable Long attachmentId) {
        service.deleteAttachment(id, attachmentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/attachments/{attachmentId}")
    public ResponseEntity<byte[]> downloadAttachment(@PathVariable Long id, @PathVariable Long attachmentId) {
        var content = service.getAttachmentContent(id, attachmentId);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(content.contentType()));
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + content.fileName().replace("\"", "") + "\""
        );
        return new ResponseEntity<>(content.data(), headers, HttpStatus.OK);
    }
}
