package app.personal_accounting.entities.household;

import app.personal_accounting.entities.UserEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Entity
@Table(name = "household_members")
public class HouseholdMemberEntity {

    @EmbeddedId
    private HouseholdMemberId id;

    @ManyToOne(optional = false)
    @MapsId("householdId")
    @JoinColumn(name = "household_id")
    private HouseholdEntity household;

    @ManyToOne(optional = false)
    @MapsId("userId")
    @JoinColumn(name = "user_id")
    private UserEntity user;

    @ManyToOne(optional = false)
    @JoinColumn(name = "role_code")
    private HouseholdRoleEntity role;
}
