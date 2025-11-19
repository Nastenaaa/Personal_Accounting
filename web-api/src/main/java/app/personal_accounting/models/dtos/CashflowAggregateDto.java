package app.personal_accounting.models.dtos;

public record CashflowAggregateDto(
        String month,
        String income,
        String expense,
        String balance
) {}

