package app.personal_accounting.repositories;

import app.personal_accounting.entities.household.HouseholdRoleEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HouseholdRoleRepository extends JpaRepository<HouseholdRoleEntity, String> {}

