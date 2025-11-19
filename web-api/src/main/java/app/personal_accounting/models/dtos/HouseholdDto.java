package app.personal_accounting.models.dtos;

public record HouseholdDto(
        Long id,
        String name,
        String role,
        Integer accountsCount,
        Integer membersCount
) {}
