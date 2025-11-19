package app.personal_accounting.mappers;

import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.models.dtos.UserDto;

public final class UserMapper {
    private UserMapper() {}
    public static UserDto toDto(UserEntity u) {
        return new UserDto(u.getId(), u.getEmail(), u.getName());
    }
}