package app.personal_accounting.models.dtos;

import java.time.OffsetDateTime;

public record AccountDto(
        Long id,
        Long userId,
        Long householdId,
        String name,
        String balance,
        String currency,
        String accountNumber,
        OffsetDateTime createdAt,
        CodeRef type,
        CodeRef state
) {
    public record CodeRef(String code) {}
}

