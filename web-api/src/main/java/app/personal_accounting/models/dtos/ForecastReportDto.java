package app.personal_accounting.models.dtos;

import java.time.LocalDate;
import java.util.List;

public record ForecastReportDto(
        LocalDate from,
        LocalDate to,
        List<ForecastPointDto> points
) {}

