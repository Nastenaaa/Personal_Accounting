package app.personal_accounting.models.dtos;

import java.time.OffsetDateTime;

public record RecurringRuleDto(
        Long id,
        Long userId,
        Long accountId,
        Long categoryId,
        String amount,
        String note,
        String cron,
        String timezone,
        boolean active,
        OffsetDateTime nextRunAt,
        OffsetDateTime lastRunAt
) {}

