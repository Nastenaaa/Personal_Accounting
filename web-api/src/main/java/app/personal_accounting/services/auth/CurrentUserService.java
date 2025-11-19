package app.personal_accounting.services.auth;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class CurrentUserService {

    public Long getRequiredUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) throw new IllegalStateException("Unauthorized");
        Object principal = auth.getPrincipal();
        if (principal instanceof AuthenticatedUser au) {
            return au.getId();
        }
        throw new IllegalStateException("Unauthorized");
    }
}

