package app.personal_accounting.models.dtos;

import java.time.LocalDate;

public record ForecastPointDto(
        LocalDate date,
        String expectedBalance
) {}

