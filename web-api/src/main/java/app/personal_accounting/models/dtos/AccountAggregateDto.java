package app.personal_accounting.models.dtos;

public record AccountAggregateDto(
        Long accountId,
        String accountName,
        String income,
        String expense
) {}

