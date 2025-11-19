package app.personal_accounting.repositories;

import app.personal_accounting.entities.account.AccountEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

public interface AccountRepository extends JpaRepository<AccountEntity, Long>, JpaSpecificationExecutor<AccountEntity> {
    Page<AccountEntity> findByNameContainingIgnoreCase(String name, Pageable pageable);

    long countByHousehold_Id(Long householdId);

    List<AccountEntity> findByHousehold_Id(Long householdId);
}
