package app.personal_accounting.entities.account;

import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.entities.household.HouseholdEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "accounts",
       uniqueConstraints = @UniqueConstraint(name = "uk_accounts_user_name", columnNames = { "user_id", "name" }))
public class AccountEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private UserEntity user;

    @ManyToOne
    @JoinColumn(name = "household_id")
    private HouseholdEntity household;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 10)
    private String currency;

    @ManyToOne(optional = false)
    @JoinColumn(name = "type_code")
    private AccountTypeEntity type;

    @ManyToOne(optional = false)
    @JoinColumn(name = "state_code")
    private AccountStateEntity state;

    @Column(name = "account_number", nullable = false, length = 50)
    private String accountNumber;
}
