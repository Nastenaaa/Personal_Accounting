package app.personal_accounting.services.auth;

import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.mappers.UserMapper;
import app.personal_accounting.models.requests.LoginUserRequest;
import app.personal_accounting.models.requests.RegisterUserRequest;
import app.personal_accounting.models.responses.AuthResponse;
import app.personal_accounting.repositories.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.apache.coyote.BadRequestException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository repo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository repo, PasswordEncoder encoder, JwtService jwt) {
        this.repo = repo; this.encoder = encoder; this.jwt = jwt;
    }

    @Transactional
    public AuthResponse register(RegisterUserRequest req) {
        if (repo.existsByEmail(req.email()))
            throw new IllegalArgumentException("Email already in use");

        UserEntity u = new UserEntity();
        u.setName(req.name());
        u.setEmail(req.email());
        u.setPasswordHash(encoder.encode(req.password()));
        repo.save(u);

        String token = jwt.generateToken(u.getId(), u.getEmail());
        return new AuthResponse(token, UserMapper.toDto(u));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginUserRequest req) throws BadRequestException {
        var user = repo.findByEmail(req.email())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        String token = jwt.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, UserMapper.toDto(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse me(HttpServletRequest request) {
        String token = extractBearer(request);
        if (token == null || !jwt.isValid(token)) {
            throw new BadCredentialsException("Invalid or missing token");
        }

        String email = jwt.extractSubject(token);
        var user = repo.findByEmail(email)
                .orElseThrow(() -> new BadCredentialsException("User not found"));

        return new AuthResponse(token, UserMapper.toDto(user));
    }

    private String extractBearer(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header == null || !header.startsWith("Bearer ")) return null;
        return header.substring(7);
    }
}
