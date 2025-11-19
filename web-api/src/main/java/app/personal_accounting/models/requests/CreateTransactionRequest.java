package app.personal_accounting.models.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter
public class CreateTransactionRequest {
    @NotNull
    private Long accountId;

    private Long categoryId;

    @NotNull
    private BigDecimal amount;

    @NotNull
    private LocalDate date;

    @Size(max = 1000)
    private String note;

    private Long loanId;

    private Long goalId;
}
