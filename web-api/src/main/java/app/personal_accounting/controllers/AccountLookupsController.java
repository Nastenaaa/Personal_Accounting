package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.AccountStateDto;
import app.personal_accounting.models.dtos.AccountTypeDto;
import app.personal_accounting.repositories.AccountStateRepository;
import app.personal_accounting.repositories.AccountTypeRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/lookups")
@PreAuthorize("isAuthenticated()")
public class AccountLookupsController {

    private final AccountTypeRepository accountTypes;
    private final AccountStateRepository accountStates;

    public AccountLookupsController(AccountTypeRepository accountTypes, AccountStateRepository accountStates) {
        this.accountTypes = accountTypes;
        this.accountStates = accountStates;
    }

    @GetMapping("/account-types")
    public ResponseEntity<List<AccountTypeDto>> getAccountTypes() {
        var items = accountTypes.findAll().stream()
                .map(e -> new AccountTypeDto(e.getCode(), e.getName()))
                .toList();
        return ResponseEntity.ok(items);
    }

    @GetMapping("/account-states")
    public ResponseEntity<List<AccountStateDto>> getAccountStates() {
        var items = accountStates.findAll().stream()
                .map(e -> new AccountStateDto(e.getCode(), e.getName()))
                .toList();
        return ResponseEntity.ok(items);
    }
}
