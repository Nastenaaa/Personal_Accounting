package app.personal_accounting.services;

import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.entities.household.HouseholdEntity;
import app.personal_accounting.entities.household.HouseholdMemberEntity;
import app.personal_accounting.entities.household.HouseholdMemberId;
import app.personal_accounting.entities.household.HouseholdRoleEntity;
import app.personal_accounting.models.dtos.HouseholdDto;
import app.personal_accounting.models.requests.CreateHouseholdRequest;
import app.personal_accounting.models.requests.UpdateHouseholdRequest;
import app.personal_accounting.repositories.HouseholdRepository;
import app.personal_accounting.repositories.HouseholdMemberRepository;
import app.personal_accounting.repositories.HouseholdRoleRepository;
import app.personal_accounting.repositories.UserRepository;
import app.personal_accounting.repositories.AccountRepository;
import app.personal_accounting.repositories.TransactionRepository;
import app.personal_accounting.services.auth.CurrentUserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;

@Service
public class HouseholdService {
    private final HouseholdRepository households;
    private final HouseholdMemberRepository members;
    private final HouseholdRoleRepository roles;
    private final UserRepository users;
    private final CurrentUserService currentUserService;
    private final AccountRepository accounts;

    public HouseholdService(HouseholdRepository households,
                            HouseholdMemberRepository members,
                            HouseholdRoleRepository roles,
                            UserRepository users,
                            CurrentUserService currentUserService,
                            AccountRepository accounts) {
        this.households = households;
        this.members = members;
        this.roles = roles;
        this.users = users;
        this.currentUserService = currentUserService;
        this.accounts = accounts;
    }

    public Page<HouseholdDto> list(int page, int size, String sort, String q) {
        Pageable pageable;
        if (sort == null || sort.isBlank()) {
            pageable = PageRequest.of(page, size);
        } else {
            String[] parts = sort.split(",");
            String prop = parts[0];
            if (prop.equalsIgnoreCase("name")) prop = "household.name";
            Sort s = (parts.length >= 2 && parts[1].equalsIgnoreCase("desc"))
                    ? Sort.by(prop).descending()
                    : Sort.by(prop).ascending();
            pageable = PageRequest.of(page, size, s);
        }

        Long userId = currentUserService.getRequiredUserId();
        Page<HouseholdMemberEntity> memPage = (q != null && !q.isBlank())
                ? members.findByUser_IdAndHousehold_NameContainingIgnoreCase(userId, q, pageable)
                : members.findByUser_Id(userId, pageable);
        return memPage.map(m -> toDtoWithStats(m));
    }

    public HouseholdDto get(Long id) {
        var e = households.findById(id).orElseThrow(() -> new NoSuchElementException("Household not found"));
        String role = null;
        Long userId = currentUserService.getRequiredUserId();
        var mm = members.findByHousehold_IdAndUser_Id(e.getId(), userId);
        role = mm.map(x -> x.getRole() != null ? x.getRole().getCode() : null).orElse(null);
        return toDto(e, role, calcAccountsCount(e.getId()), calcMembersCount(e.getId()));
    }

    public HouseholdDto create(CreateHouseholdRequest req) {
        Long userId = currentUserService.getRequiredUserId();
        HouseholdEntity e = HouseholdEntity.builder().name(req.getName()).build();
        e = households.save(e);

        UserEntity u = users.findById(userId).orElseThrow(() -> new NoSuchElementException("User not found"));
        HouseholdRoleEntity role = roles.findById("OWNER")
                .orElseGet(() -> roles.save(HouseholdRoleEntity.builder().code("OWNER").name("Owner").build()));
        HouseholdMemberEntity mm = HouseholdMemberEntity.builder()
                .id(new HouseholdMemberId(e.getId(), userId))
                .household(e)
                .user(u)
                .role(role)
                .build();
        members.save(mm);

        return toDto(e, role.getCode(), calcAccountsCount(e.getId()), calcMembersCount(e.getId()));
    }

    public HouseholdDto update(Long id, UpdateHouseholdRequest req) {
        HouseholdEntity e = households.findById(id).orElseThrow(() -> new NoSuchElementException("Household not found"));
        Long userId = currentUserService.getRequiredUserId();
        var mm = members.findByHousehold_IdAndUser_Id(id, userId)
                .orElseThrow(() -> new org.springframework.security.access.AccessDeniedException("Not a member"));
        String role = mm.getRole() != null ? mm.getRole().getCode() : null;
        if (!"OWNER".equalsIgnoreCase(role)) {
            throw new org.springframework.security.access.AccessDeniedException("Only OWNER can edit household");
        }
        if (req.getName() != null) e.setName(req.getName());
        e = households.save(e);
        return toDto(e, role, calcAccountsCount(e.getId()), calcMembersCount(e.getId()));
    }

    public void delete(Long id) {
        HouseholdEntity e = households.findById(id).orElseThrow(() -> new NoSuchElementException("Household not found"));
        Long userId = currentUserService.getRequiredUserId();
        var mm = members.findByHousehold_IdAndUser_Id(id, userId)
                .orElseThrow(() -> new org.springframework.security.access.AccessDeniedException("Not a member"));
        String role = mm.getRole() != null ? mm.getRole().getCode() : null;
        if (!"OWNER".equalsIgnoreCase(role)) {
            throw new org.springframework.security.access.AccessDeniedException("Only OWNER can delete household");
        }
        households.delete(e);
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

    private HouseholdDto toDtoWithStats(HouseholdMemberEntity m) {
        Long hid = m.getHousehold().getId();
        String role = m.getRole() != null ? m.getRole().getCode() : null;
        return toDto(m.getHousehold(), role, calcAccountsCount(hid), calcMembersCount(hid));
    }

    private HouseholdDto toDto(HouseholdEntity e, String role, int accountsCount, int membersCount) {
        return new HouseholdDto(e.getId(), e.getName(), role, accountsCount, membersCount);
    }

    private int calcAccountsCount(Long householdId) {
        return (int) accounts.countByHousehold_Id(householdId);
    }

    private int calcMembersCount(Long householdId) {
        return (int) members.countByHousehold_Id(householdId);
    }
}
