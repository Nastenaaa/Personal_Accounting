package app.personal_accounting.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class CreateRecurringRuleRequest {
    private Long userId;

    @NotNull
    private Long accountId;

    @NotNull
    private Long categoryId;

    @NotBlank
    private String amount;

    @Size(max = 1000)
    private String note;

    @NotBlank
    private String cron;

    @NotBlank
    private String timezone;

    @NotNull
    private Boolean active;

}

