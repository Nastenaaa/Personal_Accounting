package app.personal_accounting.services;

import app.personal_accounting.entities.TransactionEntity;
import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.entities.account.AccountEntity;
import app.personal_accounting.entities.account.AccountStateEntity;
import app.personal_accounting.entities.account.AccountTypeEntity;
import app.personal_accounting.entities.household.HouseholdEntity;
import app.personal_accounting.models.dtos.AccountDto;
import app.personal_accounting.models.dtos.AccountStatsDto;
import app.personal_accounting.models.requests.CreateAccountRequest;
import app.personal_accounting.models.requests.UpdateAccountRequest;
import app.personal_accounting.repositories.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import app.personal_accounting.repositories.HouseholdMemberRepository;
import app.personal_accounting.entities.household.HouseholdMemberId;
import app.personal_accounting.services.auth.CurrentUserService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.NoSuchElementException;

@Service
public class AccountService {
    private final AccountRepository accounts;
    private final UserRepository users;
    private final HouseholdRepository households;
    private final AccountTypeRepository accountTypes;
    private final AccountStateRepository accountStates;
    private final TransactionRepository transactions;
    private final HouseholdMemberRepository members;
    private final CurrentUserService currentUserService;

    public AccountService(AccountRepository accounts,
                          UserRepository users,
                          HouseholdRepository households,
                          AccountTypeRepository accountTypes,
                          AccountStateRepository accountStates,
                          TransactionRepository transactions,
                          HouseholdMemberRepository members,
                          CurrentUserService currentUserService) {
        this.accounts = accounts;
        this.users = users;
        this.households = households;
        this.accountTypes = accountTypes;
        this.accountStates = accountStates;
        this.transactions = transactions;
        this.members = members;
        this.currentUserService = currentUserService;
    }

    public Page<AccountDto> list(int page, int size, String sort, String q) {
        Pageable pageable = buildPageable(page, size, sort);
        Long userId = currentUserService.getRequiredUserId();
        Specification<AccountEntity> spec = buildAccessibleSpec(userId, q);
        return accounts.findAll(spec, pageable).map(this::toDtoWithBalance);
    }

    public AccountDto get(Long id) {
        var entity = accounts.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Account not found"));
        ensureAccessible(entity);
        return toDtoWithBalance(entity);
    }

    public AccountDto create(CreateAccountRequest req) {
        validateOwner(req.getUserId(), req.getHouseholdId());
        Long currentUserId = currentUserService.getRequiredUserId();
        if (!currentUserId.equals(req.getUserId())) {
            throw new AccessDeniedException("Cannot create account for another user");
        }
        UserEntity user = users.findById(req.getUserId())
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        HouseholdEntity household = null;
        if (req.getHouseholdId() != null) {
            var mm = members.findById(new HouseholdMemberId(req.getHouseholdId(), currentUserId))
                    .orElseThrow(() -> new AccessDeniedException("Not a member of the household"));
            String roleCode = mm.getRole() != null ? mm.getRole().getCode() : null;
            if (!"OWNER".equalsIgnoreCase(roleCode)) {
                throw new AccessDeniedException("Only OWNER can create household accounts");
            }
            household = households.findById(req.getHouseholdId())
                    .orElseThrow(() -> new NoSuchElementException("Household not found"));
        }

        AccountTypeEntity type = accountTypes.findById(req.getType().code())
                .orElseThrow(() -> new NoSuchElementException("Account type not found"));
        AccountStateEntity state = accountStates.findById(req.getState().code())
                .orElseThrow(() -> new NoSuchElementException("Account state not found"));

        String accNumber = (req.getAccountNumber() == null || req.getAccountNumber().isBlank())
                ? generateAccountNumber(req.getName())
                : req.getAccountNumber();

        AccountEntity entity = AccountEntity.builder()
                .user(user)
                .household(household)
                .name(req.getName())
                .currency(req.getCurrency())
                .type(type)
                .state(state)
                .accountNumber(accNumber)
                .build();

        entity = accounts.save(entity);

        BigDecimal initial = parseDecimal(req.getBalance());
        if (initial.compareTo(BigDecimal.ZERO) != 0) {
            TransactionEntity t = TransactionEntity.builder()
                    .account(entity)
                    .date(LocalDate.now())
                    .amount(initial)
                    .currency(entity.getCurrency())
                    .note("Initial balance")
                    .createdAt(OffsetDateTime.now())
                    .updatedAt(OffsetDateTime.now())
                    .build();
            transactions.save(t);
        }

        return toDtoWithBalance(entity);
    }

    public AccountDto update(Long id, UpdateAccountRequest req) {
        var entity = accounts.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Account not found"));
        Long currentUserId = currentUserService.getRequiredUserId();
        if (entity.getHousehold() != null) {
            var mm = members.findById(new HouseholdMemberId(entity.getHousehold().getId(), currentUserId))
                    .orElseThrow(() -> new AccessDeniedException("Not a member of the household"));
            String roleCode = mm.getRole() != null ? mm.getRole().getCode() : null;
            if (!"OWNER".equalsIgnoreCase(roleCode)) {
                throw new AccessDeniedException("Only OWNER can modify household accounts");
            }
        } else {
            if (entity.getUser() == null || !currentUserId.equals(entity.getUser().getId())) {
                throw new AccessDeniedException("Not allowed to modify this account");
            }
        }

        if (req.getUserId() != null && !req.getUserId().equals(entity.getUser().getId())) {
            var user = users.findById(req.getUserId())
                    .orElseThrow(() -> new NoSuchElementException("User not found"));
            entity.setUser(user);
        }

        if (req.getHouseholdId() != null) {
            var household = households.findById(req.getHouseholdId())
                    .orElseThrow(() -> new NoSuchElementException("Household not found"));
            entity.setHousehold(household);
        } else {
            entity.setHousehold(null);
        }

        if (req.getName() != null) entity.setName(req.getName());
        if (req.getCurrency() != null) entity.setCurrency(req.getCurrency());
        if (req.getAccountNumber() != null) entity.setAccountNumber(req.getAccountNumber());

        if (req.getType() != null && req.getType().code() != null) {
            var type = accountTypes.findById(req.getType().code())
                    .orElseThrow(() -> new NoSuchElementException("Account type not found"));
            entity.setType(type);
        }
        if (req.getState() != null && req.getState().code() != null) {
            var state = accountStates.findById(req.getState().code())
                    .orElseThrow(() -> new NoSuchElementException("Account state not found"));
            entity.setState(state);
        }

        entity = accounts.save(entity);
        return toDtoWithBalance(entity);
    }

    public AccountDto updateHousehold(Long id, Long householdId) {
        var entity = accounts.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Account not found"));
        Long currentUserId = currentUserService.getRequiredUserId();

        if (entity.getUser() == null || !currentUserId.equals(entity.getUser().getId())) {
            throw new AccessDeniedException("Not allowed to reassign this account");
        }

        if (entity.getHousehold() != null) {
            throw new IllegalStateException("Account already belongs to a household");
        }

        var mm = members.findById(new HouseholdMemberId(householdId, currentUserId))
                .orElseThrow(() -> new AccessDeniedException("Not a member of the household"));
        String roleCode = mm.getRole() != null ? mm.getRole().getCode() : null;
        if (!"OWNER".equalsIgnoreCase(roleCode)) {
            throw new AccessDeniedException("Only OWNER can attach accounts to household");
        }

        var household = households.findById(householdId)
                .orElseThrow(() -> new NoSuchElementException("Household not found"));
        entity.setHousehold(household);
        entity = accounts.save(entity);
        return toDtoWithBalance(entity);
    }

    public AccountDto detachHousehold(Long id) {
        var entity = accounts.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Account not found"));
        Long currentUserId = currentUserService.getRequiredUserId();

        if (entity.getHousehold() == null) {
            throw new IllegalStateException("Account does not belong to a household");
        }

        if (entity.getUser() == null || !currentUserId.equals(entity.getUser().getId())) {
            throw new AccessDeniedException("Not allowed to detach this account");
        }

        Long hhId = entity.getHousehold().getId();
        var mm = members.findById(new HouseholdMemberId(hhId, currentUserId))
                .orElseThrow(() -> new AccessDeniedException("Not a member of the household"));
        String roleCode = mm.getRole() != null ? mm.getRole().getCode() : null;
        if (!"OWNER".equalsIgnoreCase(roleCode)) {
            throw new AccessDeniedException("Only OWNER can detach accounts from household");
        }

        entity.setHousehold(null);
        entity = accounts.save(entity);
        return toDtoWithBalance(entity);
    }

    public void delete(Long id) {
        var entity = accounts.findById(id).orElseThrow(() -> new NoSuchElementException("Account not found"));
        Long currentUserId = currentUserService.getRequiredUserId();
        if (entity.getHousehold() != null) {
            var mm = members.findById(new HouseholdMemberId(entity.getHousehold().getId(), currentUserId))
                    .orElseThrow(() -> new AccessDeniedException("Not a member of the household"));
            String roleCode = mm.getRole() != null ? mm.getRole().getCode() : null;
            if (!"OWNER".equalsIgnoreCase(roleCode)) {
                throw new AccessDeniedException("Only OWNER can delete household accounts");
            }
        } else {
            if (entity.getUser() == null || !currentUserId.equals(entity.getUser().getId())) {
                throw new AccessDeniedException("Not allowed to delete this account");
            }
        }
        accounts.deleteById(id);
    }

    public AccountStatsDto stats(Long id, LocalDate from, LocalDate to) {
        var acc = accounts.findById(id).orElseThrow(() -> new NoSuchElementException("Account not found"));
        ensureAccessible(acc);

        BigDecimal opening = BigDecimal.ZERO;
        BigDecimal closing;
        BigDecimal income = BigDecimal.ZERO;
        BigDecimal expense = BigDecimal.ZERO;

        if (from != null) {
            opening = transactions.openingBalance(id, from);
        }

        if (from != null && to != null) {
            closing = transactions.closingBalance(id, to);
            income = transactions.sumIncomeBetween(id, from, to);
            expense = transactions.sumExpenseBetween(id, from, to);
        } else if (to != null) {
            closing = transactions.closingBalance(id, to);
            BigDecimal total = transactions.sumAmountBetween(id, LocalDate.MIN, to);
            income = total.max(BigDecimal.ZERO);
            expense = total.signum() < 0 ? total.negate() : BigDecimal.ZERO;
        } else {
            closing = transactions.sumAmountByAccountId(id);
            BigDecimal total = closing;
            income = total.max(BigDecimal.ZERO);
            expense = total.signum() < 0 ? total.negate() : BigDecimal.ZERO;
        }

        return new AccountStatsDto(
                id,
                opening.toPlainString(),
                closing.toPlainString(),
                income.toPlainString(),
                expense.toPlainString()
        );
    }

    private void validateOwner(Long userId, Long householdId) {
        if (userId == null && householdId == null) {
            throw new IllegalArgumentException("Either userId or householdId must be provided");
        }
        if (userId == null) {
            throw new IllegalArgumentException("userId is required");
        }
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

    private AccountDto toDtoWithBalance(AccountEntity e) {
        BigDecimal bal = transactions.sumAmountByAccountId(e.getId());
        return new AccountDto(
                e.getId(),
                e.getUser() != null ? e.getUser().getId() : null,
                e.getHousehold() != null ? e.getHousehold().getId() : null,
                e.getName(),
                bal.toPlainString(),
                e.getCurrency(),
                e.getAccountNumber(),
                null,
                new AccountDto.CodeRef(e.getType().getCode()),
                new AccountDto.CodeRef(e.getState().getCode())
        );
    }

    private Specification<AccountEntity> buildAccessibleSpec(Long userId, String q) {
        return (root, query, cb) -> {
            var preds = new java.util.ArrayList<jakarta.persistence.criteria.Predicate>();
            if (q != null && !q.isBlank()) {
                preds.add(cb.like(cb.lower(root.get("name")), "%" + q.toLowerCase() + "%"));
            }
            var own = cb.equal(root.get("user").get("id"), userId);
            var sub = query.subquery(Long.class);
            var hm = sub.from(app.personal_accounting.entities.household.HouseholdMemberEntity.class);
            sub.select(hm.get("household").get("id")).where(cb.equal(hm.get("user").get("id"), userId));
            var inHh = root.get("household").get("id").in(sub);
            preds.add(cb.or(own, inHh));
            return cb.and(preds.toArray(new jakarta.persistence.criteria.Predicate[0]));
        };
    }

    private void ensureAccessible(AccountEntity e) {
        Long userId = currentUserService.getRequiredUserId();
        if (e.getHousehold() != null) {
            members.findById(new HouseholdMemberId(e.getHousehold().getId(), userId))
                    .orElseThrow(() -> new AccessDeniedException("Not a member of the household"));
        } else if (e.getUser() == null || !userId.equals(e.getUser().getId())) {
            throw new AccessDeniedException("Not allowed");
        }
    }

    private String generateAccountNumber(String base) {
        String prefix = (base == null || base.isBlank()) ? "ACC" : base.replaceAll("[^A-Za-z0-9]", "");
        return (prefix + "-" + System.currentTimeMillis()).substring(0, Math.min(50, (prefix + "-" + System.currentTimeMillis()).length()));
    }

    private BigDecimal parseDecimal(String s) {
        try {
            return new BigDecimal(s);
        } catch (Exception ex) {
            throw new IllegalArgumentException("Invalid decimal value: balance");
        }
    }
}
