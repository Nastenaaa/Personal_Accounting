package app.personal_accounting.models.dtos;

public record AccountStatsDto(
        Long accountId,
        String openingBalance,
        String closingBalance,
        String totalIncome,
        String totalExpense
) {}

