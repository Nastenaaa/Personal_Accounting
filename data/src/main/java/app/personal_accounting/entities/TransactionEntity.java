package app.personal_accounting.entities;

import app.personal_accounting.entities.account.AccountEntity;
import app.personal_accounting.entities.category.CategoryEntity;
import app.personal_accounting.entities.category.CategoryTypeEntity;
import app.personal_accounting.entities.loan.LoanEntity;
import app.personal_accounting.entities.household.HouseholdGoalEntity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "transactions")
public class TransactionEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "account_id")
    private AccountEntity account;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(length = 10)
    private String currency;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private CategoryEntity category;

    @Column(length = 1000)
    private String note;

    @ManyToOne
    @JoinColumn(name = "loan_id")
    private LoanEntity loan;

    @ManyToOne
    @JoinColumn(name = "goal_id")
    private HouseholdGoalEntity goal;

    @Column(name = "created_at")
    private OffsetDateTime createdAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    @OneToMany(mappedBy = "transaction", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TransactionAttachmentEntity> attachments = new ArrayList<>();
}
