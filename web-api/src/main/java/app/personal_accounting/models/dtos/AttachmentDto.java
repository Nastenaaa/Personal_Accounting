package app.personal_accounting.models.dtos;

public record AttachmentDto(
        Long id,
        String fileName,
        String contentType,
        long sizeBytes
) {}

