package app.personal_accounting.models.dtos;

import java.time.LocalDate;

public record LoanDto(
        Long id,
        Long accountId,
        String principal,
        String interestRate,
        LocalDate startDate,
        LocalDate endDate,
        String loanKindCode
) {}

