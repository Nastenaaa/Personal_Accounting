package app.personal_accounting.repositories;

import app.personal_accounting.entities.RecurringRuleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface RecurringRuleRepository extends JpaRepository<RecurringRuleEntity, Long>, JpaSpecificationExecutor<RecurringRuleEntity> {}

