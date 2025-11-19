package app.personal_accounting.models.dtos;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

public record TransactionDto(
        Long id,
        Long accountId,
        Long categoryId,
        String categoryTypeCode,
        BigDecimal amount,
        LocalDate date,
        String note,
        Long loanId,
        Long goalId,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt,
        String currency,
        List<AttachmentDto> attachments
) {}
