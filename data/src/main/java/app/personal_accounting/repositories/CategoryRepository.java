package app.personal_accounting.repositories;

import app.personal_accounting.entities.category.CategoryEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<CategoryEntity, Long> {
    Page<CategoryEntity> findByNameContainingIgnoreCase(String name, Pageable pageable);
    Page<CategoryEntity> findByCategoryType_Code(String code, Pageable pageable);
    Page<CategoryEntity> findByNameContainingIgnoreCaseAndCategoryType_Code(String name, String code, Pageable pageable);
}

