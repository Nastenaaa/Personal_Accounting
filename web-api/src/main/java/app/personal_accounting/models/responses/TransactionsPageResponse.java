package app.personal_accounting.models.responses;

import app.personal_accounting.models.dtos.CurrencyTotalsDto;

import java.util.List;

public record TransactionsPageResponse<T>(
        long total,
        int page,
        int size,
        List<T> items,
        List<CurrencyTotalsDto> totals
) {}

