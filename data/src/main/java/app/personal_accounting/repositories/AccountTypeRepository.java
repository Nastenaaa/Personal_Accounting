package app.personal_accounting.repositories;

import app.personal_accounting.entities.account.AccountTypeEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountTypeRepository extends JpaRepository<AccountTypeEntity, String> {}

