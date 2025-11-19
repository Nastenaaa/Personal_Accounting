package app.personal_accounting.repositories;

import app.personal_accounting.entities.TransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;

public interface TransactionRepository extends JpaRepository<TransactionEntity, Long>, JpaSpecificationExecutor<TransactionEntity> {

    @Query("select coalesce(sum(t.amount), 0) from TransactionEntity t where t.account.id = :accountId")
    BigDecimal sumAmountByAccountId(@Param("accountId") Long accountId);

    @Query("select coalesce(sum(t.amount), 0) from TransactionEntity t where t.account.id = :accountId and t.date between :from and :to")
    BigDecimal sumAmountBetween(@Param("accountId") Long accountId,
                                @Param("from") LocalDate from,
                                @Param("to") LocalDate to);

    @Query("select coalesce(sum(case when t.amount > 0 then t.amount else 0 end), 0) from TransactionEntity t where t.account.id = :accountId and t.date between :from and :to")
    BigDecimal sumIncomeBetween(@Param("accountId") Long accountId,
                                @Param("from") LocalDate from,
                                @Param("to") LocalDate to);

    @Query("select coalesce(sum(case when t.amount < 0 then -t.amount else 0 end), 0) from TransactionEntity t where t.account.id = :accountId and t.date between :from and :to")
    BigDecimal sumExpenseBetween(@Param("accountId") Long accountId,
                                 @Param("from") LocalDate from,
                                 @Param("to") LocalDate to);

    @Query("select coalesce(sum(t.amount), 0) from TransactionEntity t where t.account.id = :accountId and t.date < :from")
    BigDecimal openingBalance(@Param("accountId") Long accountId,
                              @Param("from") LocalDate from);

    @Query("select coalesce(sum(t.amount), 0) from TransactionEntity t where t.account.id = :accountId and t.date <= :to")
    BigDecimal closingBalance(@Param("accountId") Long accountId,
                              @Param("to") LocalDate to);

    @Override
    @EntityGraph(attributePaths = {"category", "category.categoryType", "account", "loan"})
    java.util.List<TransactionEntity> findAll(org.springframework.data.jpa.domain.Specification<TransactionEntity> spec);

    @Override
    @EntityGraph(attributePaths = {"category", "category.categoryType", "account", "loan"})
    org.springframework.data.domain.Page<TransactionEntity> findAll(org.springframework.data.jpa.domain.Specification<TransactionEntity> spec,
                                                                   org.springframework.data.domain.Pageable pageable);

    @Override
    @EntityGraph(attributePaths = {"category", "category.categoryType", "account", "loan"})
    java.util.Optional<TransactionEntity> findById(Long id);
}
