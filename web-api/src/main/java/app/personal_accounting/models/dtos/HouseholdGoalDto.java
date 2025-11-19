package app.personal_accounting.models.dtos;

import java.time.LocalDate;

public record HouseholdGoalDto(
        Long id,
        Long householdId,
        String name,
        String targetAmount,
        String savedAmount,
        LocalDate dueDate
) {}

