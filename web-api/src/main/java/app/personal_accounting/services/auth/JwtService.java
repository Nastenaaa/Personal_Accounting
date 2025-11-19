package app.personal_accounting.services.auth;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Instant;
import java.util.Date;
@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String secret; 

    @Value("${app.jwt.ttl-seconds:3600}")
    private long ttl;

    private Key key() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(Long userId, String subject) {
        Instant now = Instant.now();
        return Jwts.builder()
                .setSubject(subject)
                .claim("uid", userId)
                .setIssuedAt(Date.from(now))
                .setExpiration(Date.from(now.plusSeconds(ttl)))
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    public Long extractUserId(String token) {
        var claims = parse(token).getBody();
        Object uid = claims.get("uid");
        if (uid == null) return null;
        if (uid instanceof Long l) return l;
        if (uid instanceof Integer i) return i.longValue();
        if (uid instanceof String s) return Long.parseLong(s);
        return null;
    }

    public String extractSubject(String token) {
        return parse(token).getBody().getSubject();
    }

    public boolean isValid(String token) {
        try {
            parse(token); 
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public boolean isExpired(String token) {
        try {
            Date expiration = parse(token).getBody().getExpiration();
            return expiration.before(new Date());
        } catch (JwtException e) {
            return true; 
        }
    }

    private Jws<Claims> parse(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key())
                .build()
                .parseClaimsJws(token);
    }
}