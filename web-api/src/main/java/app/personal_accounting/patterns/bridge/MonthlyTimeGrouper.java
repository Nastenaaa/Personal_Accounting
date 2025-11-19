package app.personal_accounting.patterns.bridge;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class MonthlyTimeGrouper implements TimeGrouper {
    private static final DateTimeFormatter YM = DateTimeFormatter.ofPattern("yyyy-MM");
    @Override
    public String key(LocalDate date) {
        return date.format(YM);
    }
}

