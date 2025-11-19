package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.CategoryTypeDto;
import app.personal_accounting.repositories.CategoryTypeRepository;
import jakarta.annotation.security.PermitAll;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/lookups")
@PreAuthorize("isAuthenticated()")
public class CategoryLookupsController {

    private final CategoryTypeRepository categoryTypes;

    public CategoryLookupsController(CategoryTypeRepository categoryTypes) {
        this.categoryTypes = categoryTypes;
    }

    @GetMapping("/category-types")
    @PermitAll
    public ResponseEntity<List<CategoryTypeDto>> getCategoryTypes() {
        var items = categoryTypes.findAll().stream()
                .map(e -> new CategoryTypeDto(e.getCode(), e.getName()))
                .toList();
        return ResponseEntity.ok(items);
    }
}
