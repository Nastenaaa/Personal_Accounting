package app.personal_accounting.controllers;

import app.personal_accounting.models.dtos.CategoryDto;
import app.personal_accounting.models.requests.CreateCategoryRequest;
import app.personal_accounting.models.requests.UpdateCategoryRequest;
import app.personal_accounting.models.responses.PageResponse;
import app.personal_accounting.services.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/categories")
@PreAuthorize("isAuthenticated()")
public class CategoriesController {

    private final CategoryService service;

    public CategoriesController(CategoryService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<PageResponse<CategoryDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) String categoryType,
            @RequestParam(required = false) String q
    ) {
        var data = service.list(page, size, sort, categoryType, q);
        var resp = new PageResponse<>(data.getTotalElements(), data.getNumber(), data.getSize(), data.getContent());
        return ResponseEntity.ok(resp);
    }

    @PostMapping
    public ResponseEntity<CategoryDto> create(@Valid @RequestBody CreateCategoryRequest req) {
        var dto = service.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .location(URI.create("/api/categories/" + dto.id()))
                .body(dto);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoryDto> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.get(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoryDto> update(@PathVariable Long id, @Valid @RequestBody UpdateCategoryRequest req) {
        return ResponseEntity.ok(service.update(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}

