package app.personal_accounting.repositories;

import app.personal_accounting.entities.household.HouseholdEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HouseholdRepository extends JpaRepository<HouseholdEntity, Long> {
    Page<HouseholdEntity> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
