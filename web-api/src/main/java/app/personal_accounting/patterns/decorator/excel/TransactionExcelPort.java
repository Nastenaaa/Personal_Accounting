package app.personal_accounting.patterns.decorator.excel;

public interface TransactionExcelPort {
    byte[] exportExcel(Long accountId, Long categoryId, String categoryType,
                       String dateFrom, String dateTo, String amountMin, String amountMax, String q);

    int importExcel(org.springframework.web.multipart.MultipartFile file);
}

