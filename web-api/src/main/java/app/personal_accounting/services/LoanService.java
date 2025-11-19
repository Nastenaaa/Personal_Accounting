package app.personal_accounting.services;

import app.personal_accounting.entities.account.AccountEntity;
import app.personal_accounting.entities.loan.LoanEntity;
import app.personal_accounting.entities.loan.LoanKindEntity;
import app.personal_accounting.models.dtos.LoanDto;
import app.personal_accounting.models.requests.CreateLoanRequest;
import app.personal_accounting.models.requests.UpdateLoanRequest;
import app.personal_accounting.repositories.AccountRepository;
import app.personal_accounting.repositories.LoanKindRepository;
import app.personal_accounting.repositories.LoanRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.NoSuchElementException;

import app.personal_accounting.entities.household.HouseholdMemberId;
import app.personal_accounting.repositories.HouseholdMemberRepository;
import app.personal_accounting.services.auth.CurrentUserService;

@Service
public class LoanService {
    private final LoanRepository loans;
    private final AccountRepository accounts;
    private final LoanKindRepository loanKinds;
    private final HouseholdMemberRepository members;
    private final CurrentUserService currentUserService;

    public LoanService(LoanRepository loans,
                       AccountRepository accounts,
                       LoanKindRepository loanKinds,
                       HouseholdMemberRepository members,
                       CurrentUserService currentUserService) {
        this.loans = loans;
        this.accounts = accounts;
        this.loanKinds = loanKinds;
        this.members = members;
        this.currentUserService = currentUserService;
    }

    public Page<LoanDto> list(int page, int size, String sort, Long accountId) {
        Pageable pageable = buildPageable(page, size, sort);
        Long userId = currentUserService.getRequiredUserId();
        if (accountId != null) {
            var acc = accounts.findById(accountId).orElseThrow(() -> new NoSuchElementException("Account not found"));
            ensureAccessible(acc);
        }
        Specification<LoanEntity> spec = buildAccessibleSpec(userId, accountId);
        return loans.findAll(spec, pageable).map(this::toDto);
    }

    public LoanDto get(Long id) {
        var e = loans.findById(id).orElseThrow(() -> new NoSuchElementException("Loan not found"));
        ensureAccessible(e.getAccount());
        return toDto(e);
    }

    public LoanDto create(CreateLoanRequest req) {
        AccountEntity account = accounts.findById(req.getAccountId())
                .orElseThrow(() -> new NoSuchElementException("Account not found"));
        ensureAccessible(account);
        LoanKindEntity kind = loanKinds.findById(req.getLoanKindCode())
                .orElseThrow(() -> new NoSuchElementException("Loan kind not found"));

        LoanEntity e = LoanEntity.builder()
                .account(account)
                .principal(parse(req.getPrincipal()))
                .interestRate(parse(req.getInterestRate()))
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .loanKind(kind)
                .build();
        e = loans.save(e);
        return toDto(e);
    }

    public LoanDto update(Long id, UpdateLoanRequest req) {
        LoanEntity e = loans.findById(id).orElseThrow(() -> new NoSuchElementException("Loan not found"));
        ensureAccessible(e.getAccount());
        if (req.getAccountId() != null) {
            var acc = accounts.findById(req.getAccountId()).orElseThrow(() -> new NoSuchElementException("Account not found"));
            ensureAccessible(acc);
            e.setAccount(acc);
        }
        if (req.getPrincipal() != null) e.setPrincipal(parse(req.getPrincipal()));
        if (req.getInterestRate() != null) e.setInterestRate(parse(req.getInterestRate()));
        if (req.getStartDate() != null) e.setStartDate(req.getStartDate());
        e.setEndDate(req.getEndDate());
        if (req.getLoanKindCode() != null) {
            e.setLoanKind(loanKinds.findById(req.getLoanKindCode()).orElseThrow(() -> new NoSuchElementException("Loan kind not found")));
        }
        e = loans.save(e);
        return toDto(e);
    }

    public void delete(Long id) {
        var e = loans.findById(id).orElseThrow(() -> new NoSuchElementException("Loan not found"));
        ensureAccessible(e.getAccount());
        loans.deleteById(id);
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

    private LoanDto toDto(LoanEntity e) {
        return new LoanDto(
                e.getId(),
                e.getAccount() != null ? e.getAccount().getId() : null,
                e.getPrincipal() != null ? e.getPrincipal().toPlainString() : null,
                e.getInterestRate() != null ? e.getInterestRate().toPlainString() : null,
                e.getStartDate(),
                e.getEndDate(),
                e.getLoanKind() != null ? e.getLoanKind().getCode() : null
        );
    }

    private BigDecimal parse(String s) {
        try { return new BigDecimal(s); }
        catch (Exception ex) { throw new IllegalArgumentException("Invalid decimal value"); }
    }

    private Specification<LoanEntity> buildAccessibleSpec(Long userId, Long accountFilter) {
        return (root, query, cb) -> {
            var preds = new java.util.ArrayList<jakarta.persistence.criteria.Predicate>();
            var acc = root.get("account");
            var own = cb.equal(acc.get("user").get("id"), userId);
            var sub = query.subquery(Long.class);
            var hm = sub.from(app.personal_accounting.entities.household.HouseholdMemberEntity.class);
            sub.select(hm.get("household").get("id")).where(cb.equal(hm.get("user").get("id"), userId));
            var inHh = acc.get("household").get("id").in(sub);
            preds.add(cb.or(own, inHh));
            if (accountFilter != null) {
                preds.add(cb.equal(acc.get("id"), accountFilter));
            }
            return cb.and(preds.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };
    }

    private void ensureAccessible(AccountEntity e) {
        Long userId = currentUserService.getRequiredUserId();
        if (e.getHousehold() != null) {
            members.findById(new HouseholdMemberId(e.getHousehold().getId(), userId))
                    .orElseThrow(() -> new org.springframework.security.access.AccessDeniedException("Not a member of the household"));
        } else if (e.getUser() == null || !userId.equals(e.getUser().getId())) {
            throw new org.springframework.security.access.AccessDeniedException("Not allowed");
        }
    }
}
