package app.personal_accounting.models.dtos;

import java.time.LocalDate;

public record TransactionPreviewDto(
        Long accountId,
        Long categoryId,
        String categoryTypeCode,
        String amount,
        LocalDate date,
        String note
) {}

