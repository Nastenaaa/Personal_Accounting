package app.personal_accounting.repositories;

import app.personal_accounting.entities.loan.LoanKindEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanKindRepository extends JpaRepository<LoanKindEntity, String> {}

