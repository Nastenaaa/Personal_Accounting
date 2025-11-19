package app.personal_accounting.services;

import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.entities.category.CategoryEntity;
import app.personal_accounting.entities.category.CategoryTypeEntity;
import app.personal_accounting.models.dtos.CategoryDto;
import app.personal_accounting.models.requests.CreateCategoryRequest;
import app.personal_accounting.models.requests.UpdateCategoryRequest;
import app.personal_accounting.repositories.CategoryRepository;
import app.personal_accounting.repositories.CategoryTypeRepository;
import app.personal_accounting.repositories.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;

@Service
public class CategoryService {
    private final CategoryRepository categories;
    private final CategoryTypeRepository categoryTypes;
    private final UserRepository users;

    public CategoryService(CategoryRepository categories, CategoryTypeRepository categoryTypes, UserRepository users) {
        this.categories = categories;
        this.categoryTypes = categoryTypes;
        this.users = users;
    }

    public Page<CategoryDto> list(int page, int size, String sort, String categoryType, String q) {
        Pageable pageable = buildPageable(page, size, sort);
        Page<CategoryEntity> data;
        if (q != null && !q.isBlank() && categoryType != null && !categoryType.isBlank()) {
            data = categories.findByNameContainingIgnoreCaseAndCategoryType_Code(q, categoryType, pageable);
        } else if (q != null && !q.isBlank()) {
            data = categories.findByNameContainingIgnoreCase(q, pageable);
        } else if (categoryType != null && !categoryType.isBlank()) {
            data = categories.findByCategoryType_Code(categoryType, pageable);
        } else {
            data = categories.findAll(pageable);
        }
        return data.map(this::toDto);
    }

    public CategoryDto get(Long id) {
        CategoryEntity e = categories.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Category not found"));
        return toDto(e);
    }

    public CategoryDto create(CreateCategoryRequest req) {
        UserEntity user = getCurrentUser();
        CategoryTypeEntity type = categoryTypes.findById(req.getCategoryTypeCode())
                .orElseThrow(() -> new NoSuchElementException("Category type not found"));

        CategoryEntity e = CategoryEntity.builder()
                .name(req.getName())
                .categoryType(type)
                .build();
        e = categories.save(e);
        return toDto(e);
    }

    public CategoryDto update(Long id, UpdateCategoryRequest req) {
        CategoryEntity e = categories.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Category not found"));
        if (req.getName() != null) e.setName(req.getName());
        if (req.getCategoryTypeCode() != null) {
            CategoryTypeEntity type = categoryTypes.findById(req.getCategoryTypeCode())
                    .orElseThrow(() -> new NoSuchElementException("Category type not found"));
            e.setCategoryType(type);
        }
        e = categories.save(e);
        return toDto(e);
    }

    public void delete(Long id) {
        if (!categories.existsById(id)) throw new NoSuchElementException("Category not found");
        categories.deleteById(id);
    }

    private Pageable buildPageable(int page, int size, String sort) {
        if (size <= 0) size = 20;
        if (page < 0) page = 0;
        if (sort == null || sort.isBlank()) return PageRequest.of(page, size);
        String[] parts = sort.split(",");
        Sort s = (parts.length >= 2 && parts[1].equalsIgnoreCase("desc"))
                ? Sort.by(parts[0]).descending()
                : Sort.by(parts[0]).ascending();
        return PageRequest.of(page, size, s);
    }

    private CategoryDto toDto(CategoryEntity e) {
        return new CategoryDto(
                e.getId(),
                e.getName(),
                e.getCategoryType() != null ? e.getCategoryType().getCode() : null
        );
    }

    private UserEntity getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Unauthorized");
        }
        String email = auth.getName();
        return users.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("User not found"));
    }
}

