package app.personal_accounting.repositories;

import app.personal_accounting.entities.category.CategoryTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryTypeRepository extends JpaRepository<CategoryTypeEntity, String> {}

