package app.personal_accounting.services;

import app.personal_accounting.entities.UserEntity;
import app.personal_accounting.entities.household.HouseholdEntity;
import app.personal_accounting.entities.household.HouseholdMemberEntity;
import app.personal_accounting.entities.household.HouseholdMemberId;
import app.personal_accounting.models.dtos.HouseholdMemberDto;
import app.personal_accounting.models.requests.CreateHouseholdMemberRequest;
import app.personal_accounting.repositories.HouseholdMemberRepository;
import app.personal_accounting.repositories.HouseholdRepository;
import app.personal_accounting.repositories.UserRepository;
import app.personal_accounting.repositories.HouseholdRoleRepository;
import app.personal_accounting.entities.household.HouseholdRoleEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.security.access.AccessDeniedException;
import app.personal_accounting.services.auth.CurrentUserService;

import java.util.NoSuchElementException;

@Service
public class HouseholdMembersService {
    private final HouseholdMemberRepository members;
    private final HouseholdRepository households;
    private final UserRepository users;
    private final HouseholdRoleRepository roles;
    private final CurrentUserService currentUserService;

    public HouseholdMembersService(HouseholdMemberRepository members, HouseholdRepository households, UserRepository users,
                                   HouseholdRoleRepository roles, CurrentUserService currentUserService) {
        this.members = members; this.households = households; this.users = users; this.roles = roles; this.currentUserService = currentUserService;
    }

    public Page<HouseholdMemberDto> list(Long householdId, int page, int size, String sort) {
        ensureOwner(householdId);
        Pageable pageable = buildPageable(page, size, sort);
        return members.findByHousehold_Id(householdId, pageable).map(this::toDto);
    }

    public HouseholdMemberDto add(Long householdId, CreateHouseholdMemberRequest req) {
        ensureOwner(householdId);
        HouseholdEntity h = households.findById(householdId).orElseThrow(() -> new NoSuchElementException("Household not found"));
        UserEntity u = users.findById(req.getUserId()).orElseThrow(() -> new NoSuchElementException("User not found"));
        HouseholdRoleEntity role = roles.findById(req.getRole())
                .orElseThrow(() -> new NoSuchElementException("Role not found"));

        HouseholdMemberEntity e = HouseholdMemberEntity.builder()
                .id(new HouseholdMemberId(householdId, req.getUserId()))
                .household(h)
                .user(u)
                .role(role)
                .build();
        e = members.save(e);
        return toDto(e);
    }

    public HouseholdMemberDto updateRole(Long householdId, Long userId, String roleCode) {
        ensureOwner(householdId);
        HouseholdMemberId id = new HouseholdMemberId(householdId, userId);
        HouseholdMemberEntity e = members.findById(id).orElseThrow(() -> new NoSuchElementException("Member not found"));
        HouseholdRoleEntity role = roles.findById(roleCode)
                .orElseThrow(() -> new NoSuchElementException("Role not found"));
        e.setRole(role);
        e = members.save(e);
        return toDto(e);
    }

    public void remove(Long householdId, Long userId) {
        ensureOwner(householdId);
        HouseholdMemberId id = new HouseholdMemberId(householdId, userId);
        if (!members.existsById(id)) throw new NoSuchElementException("Member not found");
        members.deleteById(id);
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

    private HouseholdMemberDto toDto(HouseholdMemberEntity e) {
        return new HouseholdMemberDto(
                e.getHousehold() != null ? e.getHousehold().getId() : null,
                e.getUser() != null ? e.getUser().getId() : null,
                e.getRole() != null ? e.getRole().getCode() : null,
                null
        );
    }

    private void ensureOwner(Long householdId) {
        Long userId = currentUserService.getRequiredUserId();
        HouseholdMemberId id = new HouseholdMemberId(householdId, userId);
        HouseholdMemberEntity mm = members.findById(id).orElseThrow(() -> new AccessDeniedException("Not a member"));
        String rc = mm.getRole() != null ? mm.getRole().getCode() : null;
        if (!"OWNER".equalsIgnoreCase(rc)) throw new AccessDeniedException("Only OWNER can manage members");
    }
}
