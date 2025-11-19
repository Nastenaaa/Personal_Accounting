package app.personal_accounting.models.requests;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter @Setter
public class CreateHouseholdGoalRequest {
    @NotBlank
    private String name;

    @NotBlank
    private String targetAmount;

    private String savedAmount;
    private LocalDate dueDate;
}

