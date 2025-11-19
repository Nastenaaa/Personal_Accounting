package app.personal_accounting.models.dtos;

import java.time.OffsetDateTime;

public record HouseholdMemberDto(
        Long householdId,
        Long userId,
        String role,
        OffsetDateTime addedAt
) {}

