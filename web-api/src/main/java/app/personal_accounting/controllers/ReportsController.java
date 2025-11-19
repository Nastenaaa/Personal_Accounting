package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.*;
import app.personal_accounting.services.ReportsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@PreAuthorize("isAuthenticated()")
public class ReportsController {
    private final ReportsService reports;

    public ReportsController(ReportsService reports) { this.reports = reports; }

    @GetMapping("/cashflow")
    public ResponseEntity<List<CashflowAggregateDto>> cashflow(
            @RequestParam(required = false) LocalDate dateFrom,
            @RequestParam(required = false) LocalDate dateTo,
            @RequestParam(required = false) Long accountId
    ) {
        return ResponseEntity.ok(reports.cashflow(dateFrom, dateTo, accountId));
    }

    @GetMapping("/by-category")
    public ResponseEntity<List<CategoryAggregateDto>> byCategory(
            @RequestParam(required = false) LocalDate dateFrom,
            @RequestParam(required = false) LocalDate dateTo,
            @RequestParam(required = false) Long accountId,
            @RequestParam(required = false) String categoryType
    ) {
        return ResponseEntity.ok(reports.byCategory(dateFrom, dateTo, accountId, categoryType));
    }

    @GetMapping("/by-account")
    public ResponseEntity<List<AccountAggregateDto>> byAccount(
            @RequestParam(required = false) LocalDate dateFrom,
            @RequestParam(required = false) LocalDate dateTo
    ) {
        return ResponseEntity.ok(reports.byAccount(dateFrom, dateTo));
    }

    @GetMapping("/forecast")
    public ResponseEntity<ForecastReportDto> forecast(
            @RequestParam LocalDate dateFrom,
            @RequestParam LocalDate dateTo
    ) {
        return ResponseEntity.ok(reports.forecast(dateFrom, dateTo));
    }
}

