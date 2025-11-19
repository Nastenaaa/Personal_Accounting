package app.personal_accounting.repositories;

import app.personal_accounting.entities.household.HouseholdGoalEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HouseholdGoalRepository extends JpaRepository<HouseholdGoalEntity, Long> {
    Page<HouseholdGoalEntity> findByHousehold_Id(Long householdId, Pageable pageable);
}

