package app.personal_accounting.entities.household;

import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "household_roles")
public class HouseholdRoleEntity {
    @Id
    @Column(length = 30)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;
}

