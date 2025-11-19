package app.personal_accounting.patterns.decorator.excel;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.multipart.MultipartFile;

public class LoggingTransactionExcelPort implements TransactionExcelPort {
    private static final Logger log = LoggerFactory.getLogger(LoggingTransactionExcelPort.class);
    private final TransactionExcelPort delegate;

    public LoggingTransactionExcelPort(TransactionExcelPort delegate) {
        this.delegate = delegate;
    }

    @Override
    public byte[] exportExcel(Long accountId, Long categoryId, String categoryType, String dateFrom, String dateTo, String amountMin, String amountMax, String q) {
        log.info("Exporting transactions to Excel: accountId={}, categoryId={}, categoryType={}, dateFrom={}, dateTo={}", accountId, categoryId, categoryType, dateFrom, dateTo);
        return delegate.exportExcel(accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
    }

    @Override
    public int importExcel(MultipartFile file) {
        log.info("Importing transactions from Excel: file={}", file != null ? file.getOriginalFilename() : null);
        return delegate.importExcel(file);
    }
}

