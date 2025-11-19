package app.personal_accounting.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class CreateHouseholdMemberRequest {
    @NotNull
    private Long userId;

    @NotBlank
    private String role;
}

