package app.personal_accounting.services;

import app.personal_accounting.entities.TransactionEntity;
import app.personal_accounting.models.dtos.*;
import app.personal_accounting.patterns.bridge.TimeGrouper;
import app.personal_accounting.patterns.bridge.MonthlyTimeGrouper;
import app.personal_accounting.repositories.TransactionRepository;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import app.personal_accounting.services.auth.CurrentUserService;

import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportsService {
    private final TransactionRepository transactions;
    private final CurrentUserService currentUserService;
    private final TimeGrouper timeGrouper;

    public ReportsService(TransactionRepository transactions,
                          CurrentUserService currentUserService) {
        this.transactions = transactions;
        this.currentUserService = currentUserService;
        this.timeGrouper = new MonthlyTimeGrouper();
    }

    public List<CashflowAggregateDto> cashflow(LocalDate from, LocalDate to, Long accountId) {
        List<TransactionEntity> list = transactions.findAll(spec(from, to, accountId, null));
        Map<String, List<TransactionEntity>> byMonth = list.stream()
                .collect(Collectors.groupingBy(t -> timeGrouper.key(t.getDate())));

        List<String> months = new ArrayList<>(byMonth.keySet());
        months.sort(String::compareTo);

        List<CashflowAggregateDto> result = new ArrayList<>();
        for (String m : months) {
            var txs = byMonth.get(m);
            BigDecimal income = txs.stream().map(TransactionEntity::getAmount)
                    .filter(Objects::nonNull)
                    .filter(a -> a.signum() > 0)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal expense = txs.stream().map(TransactionEntity::getAmount)
                    .filter(Objects::nonNull)
                    .filter(a -> a.signum() < 0)
                    .map(BigDecimal::negate)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal balance = income.subtract(expense);
            result.add(new CashflowAggregateDto(m, income.toPlainString(), expense.toPlainString(), balance.toPlainString()));
        }
        return result;
    }

    public List<CategoryAggregateDto> byCategory(LocalDate from, LocalDate to, Long accountId, String categoryType) {
        List<TransactionEntity> list = transactions.findAll(spec(from, to, accountId, categoryType));
        Map<Long, BigDecimal> totals = new HashMap<>();
        Map<Long, String> names = new HashMap<>();

        for (var t : list) {
            if (t.getCategory() == null) continue;
            Long id = t.getCategory().getId();
            String name = t.getCategory().getName();
            totals.merge(id, t.getAmount(), BigDecimal::add);
            names.putIfAbsent(id, name);
        }
        return totals.entrySet().stream()
                .map(e -> new CategoryAggregateDto(e.getKey(), names.get(e.getKey()), e.getValue().toPlainString()))
                .sorted(Comparator.comparing(CategoryAggregateDto::total).reversed())
                .toList();
    }

    public List<AccountAggregateDto> byAccount(LocalDate from, LocalDate to) {
        List<TransactionEntity> list = transactions.findAll(spec(from, to, null, null));
        Map<Long, String> names = new HashMap<>();
        Map<Long, BigDecimal> income = new HashMap<>();
        Map<Long, BigDecimal> expense = new HashMap<>();

        for (var t : list) {
            if (t.getAccount() == null) continue;
            Long id = t.getAccount().getId();
            String name = t.getAccount().getName();
            names.putIfAbsent(id, name);
            if (t.getAmount() != null) {
                if (t.getAmount().signum() > 0) income.merge(id, t.getAmount(), BigDecimal::add);
                if (t.getAmount().signum() < 0) expense.merge(id, t.getAmount().negate(), BigDecimal::add);
            }
        }

        Set<Long> ids = new HashSet<>();
        ids.addAll(names.keySet());
        ids.addAll(income.keySet());
        ids.addAll(expense.keySet());

        List<AccountAggregateDto> result = new ArrayList<>();
        for (Long id : ids) {
            BigDecimal inc = income.getOrDefault(id, BigDecimal.ZERO);
            BigDecimal exp = expense.getOrDefault(id, BigDecimal.ZERO);
            result.add(new AccountAggregateDto(id, names.get(id), inc.toPlainString(), exp.toPlainString()));
        }
        result.sort(Comparator.comparing(AccountAggregateDto::accountName));
        return result;
    }

    public ForecastReportDto forecast(LocalDate from, LocalDate to) {
        if (from == null || to == null || !to.isAfter(from)) {
            throw new IllegalArgumentException("dateFrom and dateTo are required and dateTo must be after dateFrom");
        }

        LocalDate openDate = from.minusDays(1);
        BigDecimal opening = transactions.findAll(spec(null, openDate, null, null)).stream()
                .map(TransactionEntity::getAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<TransactionEntity> period = transactions.findAll(spec(from, to, null, null));
        BigDecimal net = period.stream().map(TransactionEntity::getAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        long days = Math.max(1, java.time.temporal.ChronoUnit.DAYS.between(from, to) + 1);
        BigDecimal daily = net.divide(BigDecimal.valueOf(days), java.math.MathContext.DECIMAL64);

        List<ForecastPointDto> points = new ArrayList<>();
        BigDecimal balance = opening;
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            balance = balance.add(daily);
            points.add(new ForecastPointDto(d, balance.toPlainString()));
        }

        return new ForecastReportDto(from, to, points);
    }

    private Specification<TransactionEntity> spec(LocalDate from, LocalDate to, Long accountId, String categoryType) {
        Long userId = currentUserService.getRequiredUserId();
        return (root, query, cb) -> {
            List<Predicate> preds = new ArrayList<>();
            if (from != null) preds.add(cb.greaterThanOrEqualTo(root.get("date"), from));
            if (to != null) preds.add(cb.lessThanOrEqualTo(root.get("date"), to));
            if (accountId != null) preds.add(cb.equal(root.get("account").get("id"), accountId));
            if (categoryType != null && !categoryType.isBlank()) preds.add(cb.equal(root.get("category").get("categoryType").get("code"), categoryType));

            var own = cb.equal(root.get("account").get("user").get("id"), userId);
            var sub = query.subquery(Long.class);
            var hm = sub.from(app.personal_accounting.entities.household.HouseholdMemberEntity.class);
            sub.select(hm.get("household").get("id")).where(cb.equal(hm.get("user").get("id"), userId));
            var inHh = root.get("account").get("household").get("id").in(sub);
            preds.add(cb.or(own, inHh));

            return cb.and(preds.toArray(new Predicate[0]));
        };
    }
}
