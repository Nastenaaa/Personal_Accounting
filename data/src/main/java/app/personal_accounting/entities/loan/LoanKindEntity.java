package app.personal_accounting.entities.loan;

import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "loan_kinds")
public class LoanKindEntity {
    @Id
    @Column(length = 20)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;
}
