package app.personal_accounting.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Setter
@Getter
public class CreateLoanRequest {
    @NotNull
    private Long accountId;

    @NotBlank
    private String principal;

    @NotBlank
    private String interestRate;

    @NotNull
    private LocalDate startDate;

    private LocalDate endDate;

    @NotBlank
    private String loanKindCode;

}

