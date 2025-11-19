package app.personal_accounting.repositories;

import app.personal_accounting.entities.loan.LoanEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface LoanRepository extends JpaRepository<LoanEntity, Long>, JpaSpecificationExecutor<LoanEntity> {
    Page<LoanEntity> findByAccount_Id(Long accountId, Pageable pageable);
}
