package app.personal_accounting.services;

import app.personal_accounting.entities.TransactionEntity;
import app.personal_accounting.entities.TransactionAttachmentEntity;
import app.personal_accounting.entities.account.AccountEntity;
import app.personal_accounting.entities.category.CategoryEntity;
import app.personal_accounting.entities.loan.LoanEntity;
import app.personal_accounting.models.dtos.TransactionDto;
import app.personal_accounting.models.dtos.AttachmentDto;
import app.personal_accounting.models.dtos.CurrencyTotalsDto;
import app.personal_accounting.models.requests.CreateTransactionRequest;
import app.personal_accounting.models.requests.UpdateTransactionRequest;
import app.personal_accounting.repositories.*;
import app.personal_accounting.entities.household.HouseholdGoalEntity;
import app.personal_accounting.entities.household.HouseholdMemberEntity;
import app.personal_accounting.entities.household.HouseholdMemberId;
import jakarta.persistence.criteria.JoinType;
import org.apache.poi.ss.usermodel.DateUtil;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import app.personal_accounting.services.auth.CurrentUserService;

import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Subquery;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.function.Function;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import java.io.IOException;
import java.io.InputStream;

@Service
public class TransactionService {
    private final TransactionRepository transactions;
    private final AccountRepository accounts;
    private final CategoryRepository categories;
    private final LoanRepository loans;
    private final HouseholdMemberRepository members;
    private final UserRepository users;
    private final CurrentUserService currentUserService;
    private final HouseholdGoalRepository householdGoals;
    private final app.personal_accounting.patterns.decorator.excel.TransactionExcelPort excelPort;
    private final TransactionAttachmentRepository transactionAttachments;

    public TransactionService(TransactionRepository transactions, AccountRepository accounts, CategoryRepository categories, LoanRepository loans, HouseholdMemberRepository members, UserRepository users, CurrentUserService currentUserService, HouseholdGoalRepository householdGoals, app.personal_accounting.patterns.decorator.excel.TransactionExcelPort excelPort, TransactionAttachmentRepository transactionAttachments) {
        this.transactions = transactions;
        this.accounts = accounts;
        this.categories = categories;
        this.loans = loans;
        this.members = members;
        this.users = users;
        this.currentUserService = currentUserService;
        this.householdGoals = householdGoals;
        this.excelPort = excelPort;
        this.transactionAttachments = transactionAttachments;
    }

    @Transactional(readOnly = true)
    public Page<TransactionDto> list(int page, int size, String sort,
                                     Long accountId, Long categoryId, String categoryType,
                                     String dateFrom, String dateTo, String amountMin, String amountMax, String q) {
        Pageable pageable = buildPageable(page, size, sort);
        Long userId = currentUserService.getRequiredUserId();
        Specification<TransactionEntity> spec = buildSpec(userId, accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
        return transactions.findAll(spec, pageable).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public byte[] exportExcel(Long accountId, Long categoryId, String categoryType,
                              String dateFrom, String dateTo, String amountMin, String amountMax, String q) {
        return excelPort.exportExcel(accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
    }

    

    @Transactional(readOnly = true)
    public java.util.List<CurrencyTotalsDto> totals(Long accountId, Long categoryId, String categoryType,
                                                    String dateFrom, String dateTo, String amountMin, String amountMax, String q) {
        Long userId = currentUserService.getRequiredUserId();
        Specification<TransactionEntity> spec = buildSpec(userId, accountId, categoryId, categoryType, dateFrom, dateTo, amountMin, amountMax, q);
        var list = transactions.findAll(spec);

        java.util.Map<String, java.math.BigDecimal[]> acc = new java.util.HashMap<>();
        for (var t : list) {
            String cur = t.getCurrency() != null ? t.getCurrency() : "UAH";
            var arr = acc.computeIfAbsent(cur, k -> new java.math.BigDecimal[]{java.math.BigDecimal.ZERO, java.math.BigDecimal.ZERO, java.math.BigDecimal.ZERO});
            java.math.BigDecimal amount = t.getAmount() == null ? java.math.BigDecimal.ZERO : t.getAmount();
            if (amount.signum() > 0) {
                arr[0] = arr[0].add(amount);
            } else if (amount.signum() < 0) {
                arr[1] = arr[1].add(amount.negate());
            }
            arr[2] = arr[2].add(amount);
        }

        java.util.List<CurrencyTotalsDto> result = new java.util.ArrayList<>();
        for (var e : acc.entrySet()) {
            var v = e.getValue();
            result.add(new CurrencyTotalsDto(
                    e.getKey(),
                    v[0].toPlainString(),
                    v[1].toPlainString(),
                    v[2].toPlainString()
            ));
        }
        return result;
    }

    @Transactional(readOnly = true)
    public TransactionDto get(Long id) {
        var e = transactions.findById(id).orElseThrow(() -> new NoSuchElementException("Transaction not found"));
        assertAccessible(e, currentUserService.getRequiredUserId());
        return toDto(e);
    }

    @Transactional
    public TransactionDto create(CreateTransactionRequest req) {
        AccountEntity account = accounts.findById(req.getAccountId())
                .orElseThrow(() -> new NoSuchElementException("Account not found"));

        Long userId = currentUserService.getRequiredUserId();
        if (!isAccountAccessible(account, userId)) {
            throw new AccessDeniedException("Account not accessible");
        }
        if (account.getState() != null) {
            app.personal_accounting.patterns.state.AccountStateFactory
                    .of(account.getState().getCode())
                    .validate(app.personal_accounting.patterns.state.AccountOperation.CREATE_TRANSACTION);
        }

        CategoryEntity category = null;
        if (req.getCategoryId() != null) {
            category = categories.findById(req.getCategoryId())
                    .orElseThrow(() -> new NoSuchElementException("Category not found"));
        }

        LoanEntity loan = null;
        if (req.getLoanId() != null) {
            loan = loans.findById(req.getLoanId())
                    .orElseThrow(() -> new NoSuchElementException("Loan not found"));
        }

        HouseholdGoalEntity goal = null;
        if (req.getGoalId() != null) {
            goal = householdGoals.findById(req.getGoalId()).orElseThrow(() -> new NoSuchElementException("Goal not found"));
            if (goal.getHousehold() != null) {
                HouseholdMemberId mmid = new HouseholdMemberId(goal.getHousehold().getId(), userId);
                if (!members.existsById(mmid)) throw new AccessDeniedException("Goal not accessible");
            }
        }

        TransactionEntity e = TransactionEntity.builder()
                .account(account)
                .date(req.getDate())
                .amount(req.getAmount())
                .currency(account.getCurrency())
                .category(category)
                .note(req.getNote())
                .loan(loan)
                .goal(goal)
                .createdAt(OffsetDateTime.now())
                .updatedAt(OffsetDateTime.now())
                .build();
        e = transactions.save(e);

        if (goal != null && e.getAmount() != null) {
            var current = goal.getSavedAmount() != null ? goal.getSavedAmount() : java.math.BigDecimal.ZERO;
            goal.setSavedAmount(current.add(e.getAmount()));
            householdGoals.save(goal);
        }
        return toDto(e);
    }

    @Transactional
    public TransactionDto update(Long id, UpdateTransactionRequest req) {
        TransactionEntity e = transactions.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Transaction not found"));

        Long userId = currentUserService.getRequiredUserId();
        assertAccessible(e, userId);
        if (e.getAccount() != null && e.getAccount().getState() != null) {
            app.personal_accounting.patterns.state.AccountStateFactory
                    .of(e.getAccount().getState().getCode())
                    .validate(app.personal_accounting.patterns.state.AccountOperation.UPDATE_TRANSACTION);
        }

        if (req.getAccountId() != null) {
            AccountEntity newAcc = accounts.findById(req.getAccountId()).orElseThrow(() -> new NoSuchElementException("Account not found"));
            if (!isAccountAccessible(newAcc, userId)) throw new AccessDeniedException("Account not accessible");
            if (newAcc.getState() != null) {
                app.personal_accounting.patterns.state.AccountStateFactory
                        .of(newAcc.getState().getCode())
                        .validate(app.personal_accounting.patterns.state.AccountOperation.UPDATE_TRANSACTION);
            }
            e.setAccount(newAcc);
        }
        if (req.getDate() != null) e.setDate(req.getDate());

        java.math.BigDecimal oldAmount = e.getAmount();
        Long oldGoalId = e.getGoal() != null ? e.getGoal().getId() : null;

        if (req.getAmount() != null) e.setAmount(req.getAmount());
        if (req.getNote() != null) e.setNote(req.getNote());

        if (req.getCategoryId() != null) {
            e.setCategory(categories.findById(req.getCategoryId()).orElseThrow(() -> new NoSuchElementException("Category not found")));
        }
        if (req.getLoanId() != null) {
            e.setLoan(loans.findById(req.getLoanId()).orElseThrow(() -> new NoSuchElementException("Loan not found")));
        }
        if (req.getGoalId() != null) {
            HouseholdGoalEntity newGoal = householdGoals.findById(req.getGoalId()).orElseThrow(() -> new NoSuchElementException("Goal not found"));
            if (newGoal.getHousehold() != null) {
                HouseholdMemberId mmid = new HouseholdMemberId(newGoal.getHousehold().getId(), userId);
                if (!members.existsById(mmid)) throw new AccessDeniedException("Goal not accessible");
            }
            e.setGoal(newGoal);
        }

        e.setUpdatedAt(OffsetDateTime.now());
        e = transactions.save(e);

        HouseholdGoalEntity newGoal = e.getGoal();
        java.math.BigDecimal newAmount = e.getAmount();
        if (oldGoalId != null && (newGoal == null || !oldGoalId.equals(newGoal.getId()))) {
            HouseholdGoalEntity oldGoal = householdGoals.findById(oldGoalId).orElse(null);
            if (oldGoal != null && oldAmount != null) {
                var cur = oldGoal.getSavedAmount() != null ? oldGoal.getSavedAmount() : java.math.BigDecimal.ZERO;
                oldGoal.setSavedAmount(cur.subtract(oldAmount));
                householdGoals.save(oldGoal);
            }
        }
        if (newGoal != null) {
            java.math.BigDecimal delta;
            if (oldGoalId != null && oldGoalId.equals(newGoal.getId())) {
                if (newAmount != null && oldAmount != null) {
                    delta = newAmount.subtract(oldAmount);
                } else if (newAmount != null) {
                    delta = newAmount;
                } else {
                    delta = java.math.BigDecimal.ZERO;
                }
            } else {
                delta = newAmount != null ? newAmount : java.math.BigDecimal.ZERO;
            }
            if (delta != null && delta.compareTo(java.math.BigDecimal.ZERO) != 0) {
                var cur = newGoal.getSavedAmount() != null ? newGoal.getSavedAmount() : java.math.BigDecimal.ZERO;
                newGoal.setSavedAmount(cur.add(delta));
                householdGoals.save(newGoal);
            }
        }
        return toDto(e);
    }

    @Transactional
    public void delete(Long id) {
        TransactionEntity e = transactions.findById(id).orElseThrow(() -> new NoSuchElementException("Transaction not found"));
        assertAccessible(e, currentUserService.getRequiredUserId());
        if (e.getAccount() != null && e.getAccount().getState() != null) {
            app.personal_accounting.patterns.state.AccountStateFactory
                    .of(e.getAccount().getState().getCode())
                    .validate(app.personal_accounting.patterns.state.AccountOperation.DELETE_TRANSACTION);
        }
        if (e.getGoal() != null && e.getAmount() != null) {
            HouseholdGoalEntity goal = e.getGoal();
            var cur = goal.getSavedAmount() != null ? goal.getSavedAmount() : java.math.BigDecimal.ZERO;
            goal.setSavedAmount(cur.subtract(e.getAmount()));
            householdGoals.save(goal);
        }
        transactions.deleteById(id);
    }

    @Transactional
    private int importExcelInternal(org.springframework.web.multipart.MultipartFile file) {
        try (InputStream in = file.getInputStream(); XSSFWorkbook workbook = new XSSFWorkbook(in)) {
            Sheet sheet = workbook.getNumberOfSheets() > 0 ? workbook.getSheetAt(0) : null;
            if (sheet == null) return 0;

            Row header = sheet.getRow(0);
            if (header == null) return 0;

            Map<String, Integer> col = new HashMap<>();
            for (int c = 0; c < header.getLastCellNum(); c++) {
                String name = cellStr(header.getCell(c));
                if (name != null && !name.trim().isEmpty()) {
                    col.put(name.trim().toLowerCase(), c);
                }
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

                if (isBlank(dateStr)) {
                    errors.add("Рядок " + excelRow + ": порожнє поле 'date'.");
                    continue;
                }
                if (isBlank(amountStr)) {
                    errors.add("Рядок " + excelRow + ": порожнє поле 'amount'.");
                    continue;
                }
                if (isBlank(accName)) {
                    errors.add("Рядок " + excelRow + ": порожнє поле 'account_name'.");
                    continue;
                }

                LocalDate date = parseLocalDate(dateStr);
                if (date == null) {
                    errors.add("Рядок " + excelRow + ": не вдалося розпарсити 'date' = '" + dateStr + "'. Очікується YYYY-MM-DD.");
                    continue;
                }

                BigDecimal amount = parseBigDecimal(amountStr);
                if (amount == null) {
                    errors.add("Рядок " + excelRow + ": не вдалося розпарсити 'amount' = '" + amountStr + "'.");
                    continue;
                }

                AccountEntity account = findAccountByName.apply(accName.trim());
                if (account == null) {
                    errors.add("Рядок " + excelRow + ": account_name '" + accName + "' не знайдено або недоступний.");
                    continue;
                }

                CategoryEntity category = null;
                String catName = getByHeader(row, col, CATEGORY_NAME);
                if (notBlank(catName)) {
                    category = findCategoryByName.apply(catName.trim());
                    if (category == null) {
                        errors.add("Рядок " + excelRow + ": category_name '" + catName + "' не знайдено.");
                        continue;
                    }
                }

                String currency = optTrim(getByHeader(row, col, CURRENCY));
                String note     = optTrim(getByHeader(row, col, NOTE));

                LoanEntity loan = null;
                Long loanId = parseLong(getByHeader(row, col, LOAN_ID));
                if (loanId != null) {
                    loan = loans.findById(loanId).orElse(null);
                    if (loan == null) {
                        errors.add("Рядок " + excelRow + ": loan_id " + loanId + " не знайдено.");
                        continue;
                    }
                }

                TransactionEntity e = new TransactionEntity();
                e.setAccount(account);
                e.setDate(date);
                e.setAmount(amount);
                e.setCurrency(currency);
                e.setCategory(category);
                e.setNote(note);
                e.setLoan(loan);
                e.setCreatedAt(OffsetDateTime.now());
                e.setUpdatedAt(OffsetDateTime.now());

                toSave.add(e);
            }

            if (!errors.isEmpty()) {
                String message = "Імпорт перервано. Знайдено помилки:\n" + String.join("\n", errors);
                throw new IllegalArgumentException(message);
            }

            if (!toSave.isEmpty()) {
                transactions.saveAll(toSave);
            }
            return toSave.size();

        } catch (IOException ex) {
            throw new RuntimeException("Failed to import Excel", ex);
        }
    }


    @Transactional
    public int importExcel(org.springframework.web.multipart.MultipartFile file) {
        return excelPort.importExcel(file);
    }

    private static boolean isBlank(String s) { return s == null || s.trim().isEmpty(); }
    private static boolean notBlank(String s) { return !isBlank(s); }
    private static String optTrim(String s) { return s == null ? null : s.trim(); }

    private static String cellStr(Cell cell) {
        if (cell == null) return null;
        return switch (cell.getCellType()) {
            case STRING -> cell.getStringCellValue();
            case NUMERIC -> {
                if (DateUtil.isCellDateFormatted(cell)) {
                    LocalDate ld = cell.getLocalDateTimeCellValue().toLocalDate();
                    yield ld.toString();
                }
                double d = cell.getNumericCellValue();
                long l = (long) d;
                yield (Math.abs(d - l) < 1e-9) ? Long.toString(l) : Double.toString(d);
            }
            case BOOLEAN -> Boolean.toString(cell.getBooleanCellValue());
            case FORMULA -> {
                try { yield cell.getStringCellValue(); }
                catch (Exception ignored) { yield Double.toString(cell.getNumericCellValue()); }
            }
            default -> null;
        };
    }

    private static String getByHeader(Row row, Map<String, Integer> col, String headerLower) {
        Integer i = col.get(headerLower);
        return (i == null) ? null : cellStr(row.getCell(i));
    }

    private static Long parseLong(String s) {
        try { return isBlank(s) ? null : Long.parseLong(s.trim()); }
        catch (Exception e) { return null; }
    }

    private static BigDecimal parseBigDecimal(String s) {
        try { return isBlank(s) ? null : new BigDecimal(s.trim()); }
        catch (Exception e) { return null; }
    }

    private static LocalDate parseLocalDate(String s) {
        if (isBlank(s)) return null;
        try { return LocalDate.parse(s.trim()); }
        catch (Exception e) { return null; }
    }


    private Pageable buildPageable(int page, int size, String sort) {
        if (size <= 0) size = 20;
        if (page < 0) page = 0;
        if (sort == null || sort.isBlank()) return PageRequest.of(page, size);
        String[] parts = sort.split(",");
        Sort s = (parts.length >= 2 && parts[1].equalsIgnoreCase("desc"))
                ? Sort.by(parts[0]).descending()
                : Sort.by(parts[0]).ascending();
        return PageRequest.of(page, size, s);
    }

    private Specification<TransactionEntity> buildSpec(Long userId, Long accountId, Long categoryId, String categoryType,
                                                       String dateFrom, String dateTo, String amountMin, String amountMax, String q) {
        return (root, query, cb) -> {
            if (TransactionEntity.class.equals(query.getResultType())) {
                root.fetch("category", JoinType.LEFT).fetch("categoryType", JoinType.LEFT);
                root.fetch("account", JoinType.LEFT);
                root.fetch("loan", JoinType.LEFT);
                root.fetch("goal", JoinType.LEFT);
                query.distinct(true);
            }

            var preds = new ArrayList<Predicate>();
            if (accountId != null) preds.add(cb.equal(root.get("account").get("id"), accountId));
            if (categoryId != null) preds.add(cb.equal(root.get("category").get("id"), categoryId));
            if (categoryType != null && !categoryType.isBlank()) preds.add(cb.equal(root.get("category").get("categoryType").get("code"), categoryType));
            if (dateFrom != null && !dateFrom.isBlank()) preds.add(cb.greaterThanOrEqualTo(root.get("date"), java.time.LocalDate.parse(dateFrom)));
            if (dateTo != null && !dateTo.isBlank()) preds.add(cb.lessThanOrEqualTo(root.get("date"), java.time.LocalDate.parse(dateTo)));
            if (amountMin != null && !amountMin.isBlank()) preds.add(cb.greaterThanOrEqualTo(root.get("amount"), new BigDecimal(amountMin)));
            if (amountMax != null && !amountMax.isBlank()) preds.add(cb.lessThanOrEqualTo(root.get("amount"), new BigDecimal(amountMax)));
            if (q != null && !q.isBlank()) preds.add(cb.like(cb.lower(root.get("note")), "%" + q.toLowerCase() + "%"));

            var ownAcc = cb.equal(root.get("account").get("user").get("id"), userId);
            Subquery<Long> sub = query.subquery(Long.class);
            var hm = sub.from(HouseholdMemberEntity.class);
            sub.select(hm.get("household").get("id")).where(cb.equal(hm.get("user").get("id"), userId));
            var inHouseholds = root.get("account").get("household").get("id").in(sub);
            preds.add(cb.or(ownAcc, inHouseholds));

            return cb.and(preds.toArray(new Predicate[0]));
        };
    }

    private TransactionDto toDto(TransactionEntity e) {
        java.util.List<AttachmentDto> atts = new java.util.ArrayList<>();
        if (e.getAttachments() != null) {
            for (TransactionAttachmentEntity a : e.getAttachments()) {
                atts.add(new AttachmentDto(a.getId(), a.getFileName(), a.getContentType(), a.getSizeBytes()));
            }
        }
        return new TransactionDto(
                e.getId(),
                e.getAccount() != null ? e.getAccount().getId() : null,
                e.getCategory() != null ? e.getCategory().getId() : null,
                e.getCategory() != null && e.getCategory().getCategoryType() != null ? e.getCategory().getCategoryType().getCode() : null,
                e.getAmount(),
                e.getDate(),
                e.getNote(),
                e.getLoan() != null ? e.getLoan().getId() : null,
                e.getGoal() != null ? e.getGoal().getId() : null,
                e.getCreatedAt(),
                e.getUpdatedAt(),
                e.getCurrency(),
                java.util.Collections.unmodifiableList(atts)
        );
    }


    private boolean isAccountAccessible(AccountEntity account, Long userId) {
        if (account.getUser() != null && userId.equals(account.getUser().getId())) return true;
        if (account.getHousehold() != null) {
            HouseholdMemberId id = new HouseholdMemberId(account.getHousehold().getId(), userId);
            return members.existsById(id);
        }
        return false;
    }

    private void assertAccessible(TransactionEntity e, Long userId) {
        if (e == null || e.getAccount() == null) throw new AccessDeniedException("Not accessible");
        if (!isAccountAccessible(e.getAccount(), userId)) throw new AccessDeniedException("Not accessible");
    }

    private BigDecimal parseDecimal(String s) {
        try { return new BigDecimal(s); }
        catch (Exception ex) { throw new IllegalArgumentException("Invalid decimal value: amount"); }
    }

    @Transactional
    public java.util.List<AttachmentDto> addAttachments(Long transactionId, java.util.List<org.springframework.web.multipart.MultipartFile> files) {
        Long userId = currentUserService.getRequiredUserId();
        TransactionEntity tx = transactions.findById(transactionId).orElseThrow(() -> new IllegalArgumentException("Not found"));
        assertAccessible(tx, userId);

        java.util.List<AttachmentDto> result = new java.util.ArrayList<>();
        for (org.springframework.web.multipart.MultipartFile f : files) {
            if (f == null || f.isEmpty()) continue;
            byte[] data;
            try {
                data = f.getBytes();
            } catch (IOException e) {
                throw new RuntimeException("Failed to read file", e);
            }
            TransactionAttachmentEntity att = TransactionAttachmentEntity.builder()
                    .transaction(tx)
                    .fileName(f.getOriginalFilename() != null ? f.getOriginalFilename() : "file")
                    .contentType(f.getContentType() != null ? f.getContentType() : "application/octet-stream")
                    .sizeBytes(f.getSize())
                    .data(data)
                    .build();
            att = transactionAttachments.save(att);
            result.add(new AttachmentDto(att.getId(), att.getFileName(), att.getContentType(), att.getSizeBytes()));
        }
        return result;
    }

    @Transactional
    public void deleteAttachment(Long transactionId, Long attachmentId) {
        Long userId = currentUserService.getRequiredUserId();
        TransactionAttachmentEntity att = transactionAttachments.findById(attachmentId)
                .orElseThrow(() -> new IllegalArgumentException("Not found"));
        if (att.getTransaction() == null || !att.getTransaction().getId().equals(transactionId)) {
            throw new IllegalArgumentException("Not found");
        }
        assertAccessible(att.getTransaction(), userId);
        transactionAttachments.deleteById(attachmentId);
    }

    public record AttachmentContent(byte[] data, String contentType, String fileName) {}

    @Transactional(readOnly = true)
    public AttachmentContent getAttachmentContent(Long transactionId, Long attachmentId) {
        Long userId = currentUserService.getRequiredUserId();
        TransactionAttachmentEntity att = transactionAttachments.findById(attachmentId)
                .orElseThrow(() -> new IllegalArgumentException("Not found"));
        if (att.getTransaction() == null || !att.getTransaction().getId().equals(transactionId)) {
            throw new IllegalArgumentException("Not found");
        }
        assertAccessible(att.getTransaction(), userId);
        return new AttachmentContent(att.getData(), att.getContentType(), att.getFileName());
    }
}
