package app.personal_accounting.repositories;

import app.personal_accounting.entities.account.AccountStateEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountStateRepository extends JpaRepository<AccountStateEntity, String> {}

