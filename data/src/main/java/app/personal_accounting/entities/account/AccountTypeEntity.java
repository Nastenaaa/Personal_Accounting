package app.personal_accounting.entities.account;

import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "account_types")
public class AccountTypeEntity {
    @Id
    @Column(length = 20)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;
}
