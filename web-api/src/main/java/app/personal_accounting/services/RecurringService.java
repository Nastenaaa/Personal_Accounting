package app.personal_accounting.services;

import app.personal_accounting.entities.RecurringRuleEntity;
import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.entities.account.AccountEntity;
import app.personal_accounting.entities.category.CategoryEntity;
import app.personal_accounting.models.dtos.RecurringRuleDto;
import app.personal_accounting.models.dtos.TransactionPreviewDto;
import app.personal_accounting.models.requests.CreateRecurringRuleRequest;
import app.personal_accounting.models.requests.UpdateRecurringRuleRequest;
import app.personal_accounting.repositories.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class RecurringService {
    private final RecurringRuleRepository rules;
    private final AccountRepository accounts;
    private final CategoryRepository categories;
    private final UserRepository users;

    public RecurringService(RecurringRuleRepository rules, AccountRepository accounts, CategoryRepository categories, UserRepository users) {
        this.rules = rules;
        this.accounts = accounts;
        this.categories = categories;
        this.users = users;
    }

    public Page<RecurringRuleDto> list(int page, int size, String sort, Long accountId, Long categoryId, Boolean active) {
        Pageable pageable = buildPageable(page, size, sort);
        Specification<RecurringRuleEntity> spec = (root, query, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            if (accountId != null) preds.add(cb.equal(root.get("account").get("id"), accountId));
            if (categoryId != null) preds.add(cb.equal(root.get("category").get("id"), categoryId));
            if (active != null) preds.add(active ? cb.isTrue(root.get("active")) : cb.isFalse(root.get("active")));
            return cb.and(preds.toArray(new Predicate[0]));
        };
        return rules.findAll(spec, pageable).map(this::toDto);
    }

    public RecurringRuleDto get(Long id) {
        var e = rules.findById(id).orElseThrow(() -> new NoSuchElementException("Recurring rule not found"));
        return toDto(e);
    }

    public RecurringRuleDto create(CreateRecurringRuleRequest req) {
        UserEntity user = resolveUser(req.getUserId());
        AccountEntity account = accounts.findById(req.getAccountId()).orElseThrow(() -> new NoSuchElementException("Account not found"));
        CategoryEntity category = categories.findById(req.getCategoryId()).orElseThrow(() -> new NoSuchElementException("Category not found"));

        RecurringRuleEntity e = RecurringRuleEntity.builder()
                .user(user)
                .account(account)
                .category(category)
                .amount(parse(req.getAmount()))
                .note(req.getNote())
                .cron(req.getCron())
                .timezone(req.getTimezone())
                .active(Boolean.TRUE.equals(req.getActive()))
                .build();
        e = rules.save(e);
        return toDto(e);
    }

    public RecurringRuleDto update(Long id, UpdateRecurringRuleRequest req) {
        RecurringRuleEntity e = rules.findById(id).orElseThrow(() -> new NoSuchElementException("Recurring rule not found"));
        if (req.getUserId() != null) e.setUser(resolveUser(req.getUserId()));
        if (req.getAccountId() != null) e.setAccount(accounts.findById(req.getAccountId()).orElseThrow(() -> new NoSuchElementException("Account not found")));
        if (req.getCategoryId() != null) e.setCategory(categories.findById(req.getCategoryId()).orElseThrow(() -> new NoSuchElementException("Category not found")));
        if (req.getAmount() != null) e.setAmount(parse(req.getAmount()));
        if (req.getNote() != null) e.setNote(req.getNote());
        if (req.getCron() != null) e.setCron(req.getCron());
        if (req.getTimezone() != null) e.setTimezone(req.getTimezone());
        if (req.getActive() != null) e.setActive(req.getActive());
        e = rules.save(e);
        return toDto(e);
    }

    public void delete(Long id) {
        if (!rules.existsById(id)) throw new NoSuchElementException("Recurring rule not found");
        rules.deleteById(id);
    }

    public RecurringRuleDto activate(Long id) {
        RecurringRuleEntity e = rules.findById(id).orElseThrow(() -> new NoSuchElementException("Recurring rule not found"));
        e.setActive(true);
        e = rules.save(e);
        return toDto(e);
    }

    public RecurringRuleDto deactivate(Long id) {
        RecurringRuleEntity e = rules.findById(id).orElseThrow(() -> new NoSuchElementException("Recurring rule not found"));
        e.setActive(false);
        e = rules.save(e);
        return toDto(e);
    }

    public List<TransactionPreviewDto> preview(CreateRecurringRuleRequest rule, LocalDate from, LocalDate to) {
        AccountEntity account = accounts.findById(rule.getAccountId()).orElseThrow(() -> new NoSuchElementException("Account not found"));
        CategoryEntity category = categories.findById(rule.getCategoryId()).orElseThrow(() -> new NoSuchElementException("Category not found"));
        String typeCode = category.getCategoryType() != null ? category.getCategoryType().getCode() : null;

        List<LocalDate> dates = generateDates(rule.getCron(), from, to);
        List<TransactionPreviewDto> res = new ArrayList<>();
        for (LocalDate d : dates) {
            res.add(new TransactionPreviewDto(
                    account.getId(),
                    category.getId(),
                    typeCode,
                    rule.getAmount(),
                    d,
                    rule.getNote()
            ));
        }
        return res;
    }

    private List<LocalDate> generateDates(String cron, LocalDate from, LocalDate to) {
        List<LocalDate> result = new ArrayList<>();
        if (from == null || to == null || from.isAfter(to)) return result;
        String[] parts = cron != null ? cron.trim().split("\\s+") : new String[0];
        boolean monthlyDayOne = parts.length >= 6 && "1".equals(parts[3]);
        boolean daily = parts.length >= 6 && ("*".equals(parts[3]) || "?".equals(parts[3]));
        if (monthlyDayOne) {
            LocalDate cursor = from.withDayOfMonth(1);
            if (cursor.isBefore(from)) cursor = cursor.plusMonths(1);
            while (!cursor.isAfter(to)) {
                result.add(cursor);
                cursor = cursor.plusMonths(1);
            }
            return result;
        }
        if (daily) {
            for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) result.add(d);
            return result;
        }
        result.add(from);
        return result;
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

    private RecurringRuleDto toDto(RecurringRuleEntity e) {
        return new RecurringRuleDto(
                e.getId(),
                e.getUser() != null ? e.getUser().getId() : null,
                e.getAccount() != null ? e.getAccount().getId() : null,
                e.getCategory() != null ? e.getCategory().getId() : null,
                e.getAmount() != null ? e.getAmount().toPlainString() : null,
                e.getNote(),
                e.getCron(),
                e.getTimezone(),
                e.isActive(),
                e.getNextRunAt(),
                null
        );
    }

    private BigDecimal parse(String s) {
        try { return new BigDecimal(s); }
        catch (Exception ex) { throw new IllegalArgumentException("Invalid decimal value: amount"); }
    }

    private UserEntity resolveUser(Long userId) {
        if (userId != null) {
            return users.findById(userId).orElseThrow(() -> new NoSuchElementException("User not found"));
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) throw new IllegalStateException("Unauthorized");
        return users.findByEmail(auth.getName()).orElseThrow(() -> new NoSuchElementException("User not found"));
    }
}

