package app.personal_accounting.models.requests;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class CreateAccountRequest {
    private Long userId;
    private Long householdId;

    @NotBlank
    @Size(max = 200)
    private String name;

    @NotBlank
    @Size(max = 10)
    private String currency;

    @Size(max = 50)
    private String accountNumber;

    @NotNull
    private CodeRef type;

    @NotNull
    private CodeRef state;

    @NotBlank
    private String balance;

    public record CodeRef(@NotBlank String code) {}
}

