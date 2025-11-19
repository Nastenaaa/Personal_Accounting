package app.personal_accounting.models.dtos;

public record CurrencyTotalsDto(
        String currency,
        String income,
        String expense,
        String net
) {}

