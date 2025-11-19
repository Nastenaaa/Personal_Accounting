package app.personal_accounting.models.requests;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginUserRequest(
        @Email @NotBlank String email,
        @NotBlank String password
) {}