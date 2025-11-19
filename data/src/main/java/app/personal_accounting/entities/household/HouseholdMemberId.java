package app.personal_accounting.entities.household;

import jakarta.persistence.*;
import lombok.*;
import java.io.Serializable;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @EqualsAndHashCode
@Embeddable
public class HouseholdMemberId implements Serializable {
    @Column(name = "household_id")
    private Long householdId;

    @Column(name = "user_id")
    private Long userId;
}
