package app.personal_accounting.models.responses;

import app.personal_accounting.models.dtos.UserDto;

public record AuthResponse(String token, UserDto user) {}