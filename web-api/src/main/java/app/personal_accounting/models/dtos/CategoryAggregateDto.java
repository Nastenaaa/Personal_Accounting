package app.personal_accounting.models.dtos;

public record CategoryAggregateDto(
        Long categoryId,
        String categoryName,
        String total
) {}

