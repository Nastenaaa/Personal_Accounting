package app.personal_accounting.models.responses;

import java.util.List;

public record PageResponse<T>(
        long total,
        int page,
        int size,
        List<T> items
) {}

