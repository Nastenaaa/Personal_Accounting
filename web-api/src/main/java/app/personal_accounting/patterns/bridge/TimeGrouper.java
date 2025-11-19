package app.personal_accounting.patterns.bridge;

import java.time.LocalDate;

public interface TimeGrouper {
    String key(LocalDate date);
}

