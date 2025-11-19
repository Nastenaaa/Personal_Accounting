package app.personal_accounting.patterns.decorator.excel;

import app.personal_accounting.entities.TransactionEntity;
import app.personal_accounting.entities.account.AccountEntity;
import app.personal_accounting.entities.category.CategoryEntity;
import app.personal_accounting.entities.household.HouseholdMemberEntity;
import app.personal_accounting.entities.household.HouseholdMemberId;
import app.personal_accounting.entities.loan.LoanEntity;
import app.personal_accounting.patterns.prototype.TransactionPrototype;
import app.personal_accounting.repositories.*;
import app.personal_accounting.services.auth.CurrentUserService;
import jakarta.persistence.criteria.Predicate;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.jpa.domain.Specification;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

public class BasicTransactionExcelPort implements TransactionExcelPort {
    private final TransactionRepository transactions;
    private final AccountRepository accounts;
    private final CategoryRepository categories;
    private final LoanRepository loans;
    private final HouseholdGoalRepository householdGoals;
    private final HouseholdMemberRepository members;
    private final UserRepository users;
    private final CurrentUserService currentUserService;

    public BasicTransactionExcelPort(TransactionRepository transactions, AccountRepository accounts,
                                     CategoryRepository categories, LoanRepository loans,
                                     HouseholdGoalRepository householdGoals, HouseholdMemberRepository members,
                                     UserRepository users, CurrentUserService currentUserService) {
        this.transactions = transactions;
        this.accounts = accounts;
        this.categories = categories;
        this.loans = loans;
        this.householdGoals = householdGoals;
        this.members = members;
        this.users = users;
        this.currentUserService = currentUserService;
    }

    @Override
    public byte[] exportExcel(Long accountId, Long categoryId, String categoryType,
                              String dateFrom, String dateTo, String amountMin, String amountMax, String q) {
        Long userId = currentUserService.getRequiredUserId();
        Specification<TransactionEntity> spec = buildSpec(userId, accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
        List<TransactionEntity> list = transactions.findAll(spec);

        Set<Long> accountIds = list.stream()
                .map(t -> t.getAccount() != null ? t.getAccount().getId() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Set<Long> categoryIds = list.stream()
                .map(t -> t.getCategory() != null ? t.getCategory().getId() : null)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<Long, String> accountNames = accounts.findAllById(accountIds).stream()
                .collect(Collectors.toMap(AccountEntity::getId, AccountEntity::getName));
        Map<Long, String> categoryNames = categories.findAllById(categoryIds).stream()
                .collect(Collectors.toMap(CategoryEntity::getId, CategoryEntity::getName));

        try (var workbook = new XSSFWorkbook(); var out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Transactions");
            Row header = sheet.createRow(0);
            String[] cols = new String[] {
                    "id","date","amount","currency","account_id","account_name",
                    "category_id","category_name","category_type","note","loan_id","created_at","updated_at"
            };
            for (int i = 0; i < cols.length; i++) header.createCell(i).setCellValue(cols[i]);

            int r = 1;
            for (TransactionEntity t : list) {
                Row row = sheet.createRow(r++);
                int i = 0;
                row.createCell(i++).setCellValue(t.getId() != null ? t.getId() : 0);
                if (t.getDate() != null) {
                    row.createCell(i++).setCellValue(java.util.Date.from(t.getDate().atStartOfDay(java.time.ZoneId.systemDefault()).toInstant()));
                } else {
                    row.createCell(i++).setCellValue("");
                }
                row.createCell(i++).setCellValue(t.getAmount() != null ? t.getAmount().doubleValue() : 0.0);
                row.createCell(i++).setCellValue(t.getCurrency() != null ? t.getCurrency() : "");
                Long accId = t.getAccount() != null ? t.getAccount().getId() : null;
                row.createCell(i++).setCellValue(accId != null ? accId : 0);
                row.createCell(i++).setCellValue(accId != null ? accountNames.getOrDefault(accId, "") : "");
                Long catId = t.getCategory() != null ? t.getCategory().getId() : null;
                row.createCell(i++).setCellValue(catId != null ? catId : 0);
                row.createCell(i++).setCellValue(catId != null ? categoryNames.getOrDefault(catId, "") : "");
                String catType = (t.getCategory() != null && t.getCategory().getCategoryType() != null)
                        ? t.getCategory().getCategoryType().getCode() : null;
                row.createCell(i++).setCellValue(catType != null ? catType : "");
                row.createCell(i++).setCellValue(t.getNote() != null ? t.getNote() : "");
                row.createCell(i++).setCellValue(t.getLoan() != null ? (t.getLoan().getId() != null ? t.getLoan().getId() : 0) : 0);
                row.createCell(i++).setCellValue(t.getCreatedAt() != null ? t.getCreatedAt().toString() : "");
                row.createCell(i++).setCellValue(t.getUpdatedAt() != null ? t.getUpdatedAt().toString() : "");
            }

            for (int col = 0; col < 10; col++) sheet.autoSizeColumn(col);
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Failed to generate Excel", e);
        }
    }

    @Override
    public int importExcel(org.springframework.web.multipart.MultipartFile file) {
        try (InputStream in = file.getInputStream(); XSSFWorkbook workbook = new XSSFWorkbook(in)) {
            Sheet sheet = workbook.getNumberOfSheets() > 0 ? workbook.getSheetAt(0) : null;
            if (sheet == null) return 0;

            Row header = sheet.getRow(0);
            if (header == null) return 0;

            Map<String, Integer> col = new HashMap<>();
            for (int c = 0; c < header.getLastCellNum(); c++) {
                String name = cellStr(header.getCell(c));
                if (name != null && !name.trim().isEmpty()) col.put(name.trim().toLowerCase(), c);
            }

            final String DATE = "date";
            final String AMOUNT = "amount";
            final String ACCOUNT_NAME = "account_name";
            final String CATEGORY_NAME = "category_name";
            final String CURRENCY = "currency";
            final String NOTE = "note";
            final String LOAN_ID = "loan_id";

            Long userId = currentUserService.getRequiredUserId();

            List<AccountEntity> accessibleAccounts = accounts.findAll().stream()
                    .filter(a -> isAccountAccessible(a, userId))
                    .toList();
            Function<String, AccountEntity> findAccountByName =
                    nm -> accessibleAccounts.stream()
                            .filter(a -> a.getName() != null && a.getName().equalsIgnoreCase(nm))
                            .findFirst().orElse(null);

            List<CategoryEntity> allCategories = categories.findAll();
            Function<String, CategoryEntity> findCategoryByName =
                    nm -> allCategories.stream()
                            .filter(c -> c.getName() != null && c.getName().equalsIgnoreCase(nm))
                            .findFirst().orElse(null);

            List<String> errors = new ArrayList<>();
            List<TransactionEntity> toSave = new ArrayList<>();

            for (int r = 1; r <= sheet.getLastRowNum(); r++) {
                Row row = sheet.getRow(r);
                if (row == null) continue;
                int excelRow = r + 1;

                String dateStr   = getByHeader(row, col, DATE);
                String amountStr = getByHeader(row, col, AMOUNT);
                String accName   = getByHeader(row, col, ACCOUNT_NAME);

                if (isBlank(dateStr)) { errors.add("Рядок " + excelRow + ": відсутня колонка 'date'."); continue; }
                if (isBlank(amountStr)) { errors.add("Рядок " + excelRow + ": відсутня колонка 'amount'."); continue; }
                if (isBlank(accName)) { errors.add("Рядок " + excelRow + ": відсутня колонка 'account_name'."); continue; }

                LocalDate date = parseLocalDate(dateStr);
                if (date == null) { errors.add("Рядок " + excelRow + ": невірний формат 'date' = '" + dateStr + "'. Очікується YYYY-MM-DD."); continue; }

                BigDecimal amount = parseBigDecimal(amountStr);
                if (amount == null) { errors.add("Рядок " + excelRow + ": невірне число 'amount' = '" + amountStr + "'."); continue; }

                AccountEntity account = findAccountByName.apply(accName);
                if (account == null) { errors.add("Рядок " + excelRow + ": акаунт '" + accName + "' не знайдено/недоступний."); continue; }
                try {
                    app.personal_accounting.patterns.state.AccountStateFactory
                            .of(account.getState() != null ? account.getState().getCode() : null)
                            .validate(app.personal_accounting.patterns.state.AccountOperation.CREATE_TRANSACTION);
                } catch (IllegalStateException ex) {
                    errors.add("Рядок " + excelRow + ": " + ex.getMessage());
                    continue;
                }

                String catName = getByHeader(row, col, CATEGORY_NAME);
                CategoryEntity category = isBlank(catName) ? null : findCategoryByName.apply(catName);
                String currency = getByHeader(row, col, CURRENCY);
                String note = getByHeader(row, col, NOTE);
                String loanStr = getByHeader(row, col, LOAN_ID);
                LoanEntity loan = null;
                if (!isBlank(loanStr)) {
                    try { loan = loans.findById(Long.parseLong(loanStr)).orElse(null); }
                    catch (Exception ignored) { }
                }

                TransactionPrototype proto = new TransactionPrototype(account);
                TransactionEntity e = proto.cloneObject();
                e.setDate(date);
                e.setAmount(amount);
                e.setCurrency(currency != null && !currency.isBlank() ? currency : account.getCurrency());
                e.setCategory(category);
                e.setNote(note);
                e.setLoan(loan);
                e.setCreatedAt(OffsetDateTime.now());
                e.setUpdatedAt(OffsetDateTime.now());

                toSave.add(e);
            }

            if (!errors.isEmpty()) {
                throw new IllegalArgumentException(String.join("; ", errors));
            }

            transactions.saveAll(toSave);
            return toSave.size();
        } catch (IOException e) {
            throw new RuntimeException("Failed to read Excel", e);
        }
    }

    private String getByHeader(Row row, Map<String, Integer> col, String name) {
        Integer idx = col.get(name);
        if (idx == null) return null;
        return cellStr(row.getCell(idx));
    }

    private boolean isBlank(String s) { return s == null || s.trim().isEmpty(); }

    private String cellStr(Cell c) {
        if (c == null) return null;
        return switch (c.getCellType()) {
            case STRING -> c.getStringCellValue();
            case NUMERIC -> DateUtil.isCellDateFormatted(c)
                    ? c.getLocalDateTimeCellValue().toLocalDate().toString()
                    : BigDecimal.valueOf(c.getNumericCellValue()).toPlainString();
            case BOOLEAN -> Boolean.toString(c.getBooleanCellValue());
            default -> null;
        };
    }

    private BigDecimal parseBigDecimal(String s) {
        try { return new BigDecimal(s); } catch (Exception ex) { return null; }
    }

    private LocalDate parseLocalDate(String s) {
        try { return LocalDate.parse(s); } catch (Exception ex) { return null; }
    }

    private boolean isAccountAccessible(AccountEntity account, Long userId) {
        if (account.getHousehold() != null) {
            HouseholdMemberId id = new HouseholdMemberId(account.getHousehold().getId(), userId);
            return members.existsById(id);
        }
        return account.getUser() != null && Objects.equals(account.getUser().getId(), userId);
    }

    private Specification<TransactionEntity> buildSpec(Long userId, Long accountId, Long categoryId, String categoryType,
                                                      String dateFrom, String dateTo, String amountMin, String amountMax, String q) {
        return (root, query, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            if (accountId != null) preds.add(cb.equal(root.get("account").get("id"), accountId));
            if (categoryId != null) preds.add(cb.equal(root.get("category").get("id"), categoryId));
            if (categoryType != null && !categoryType.isBlank()) preds.add(cb.equal(root.get("category").get("categoryType").get("code"), categoryType));
            if (dateFrom != null && !dateFrom.isBlank()) preds.add(cb.greaterThanOrEqualTo(root.get("date"), LocalDate.parse(dateFrom)));
            if (dateTo != null && !dateTo.isBlank()) preds.add(cb.lessThanOrEqualTo(root.get("date"), LocalDate.parse(dateTo)));
            if (amountMin != null && !amountMin.isBlank()) preds.add(cb.greaterThanOrEqualTo(root.get("amount"), new BigDecimal(amountMin)));
            if (amountMax != null && !amountMax.isBlank()) preds.add(cb.lessThanOrEqualTo(root.get("amount"), new BigDecimal(amountMax)));
            if (q != null && !q.isBlank()) preds.add(cb.like(cb.lower(root.get("note")), "%" + q.toLowerCase() + "%"));

            var own = cb.equal(root.get("account").get("user").get("id"), userId);
            var sub = query.subquery(Long.class);
            var hm = sub.from(HouseholdMemberEntity.class);
            sub.select(hm.get("household").get("id")).where(cb.equal(hm.get("user").get("id"), userId));
            var inHh = root.get("account").get("household").get("id").in(sub);
            preds.add(cb.or(own, inHh));
            return cb.and(preds.toArray(new Predicate[0]));
        };
    }
}
