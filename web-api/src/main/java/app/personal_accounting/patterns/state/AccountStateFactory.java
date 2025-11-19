package app.personal_accounting.patterns.state;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Flyweight factory for AccountState implementations.
 */
public class AccountStateFactory {
    private static final Map<String, AccountState> cache = new ConcurrentHashMap<>();

    public static AccountState of(String code) {
        if (code == null) return new ActiveState();
        String key = code.trim().toUpperCase();
        return cache.computeIfAbsent(key, k -> switch (k) {
            case "FROZEN" -> new FrozenState();
            case "CLOSED" -> new ClosedState();
            default -> new ActiveState();
        });
    }
}

