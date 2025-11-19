package app.personal_accounting.models.requests;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class UpdateAccountHouseholdRequest {
    @NotNull
    private Long householdId;
}

