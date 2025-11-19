package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.LoanKindDto;
import app.personal_accounting.repositories.LoanKindRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/lookups")
@PreAuthorize("isAuthenticated()")
public class LoanLookupsController {

    private final LoanKindRepository loanKinds;

    public LoanLookupsController(LoanKindRepository loanKinds) {
        this.loanKinds = loanKinds;
    }

    @GetMapping("/loan-kinds")
    public ResponseEntity<List<LoanKindDto>> getLoanKinds() {
        var items = loanKinds.findAll().stream()
                .map(e -> new LoanKindDto(e.getCode(), e.getName()))
                .toList();
        return ResponseEntity.ok(items);
    }
}

