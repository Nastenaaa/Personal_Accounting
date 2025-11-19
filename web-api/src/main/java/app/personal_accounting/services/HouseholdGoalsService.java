package app.personal_accounting.services;

import app.personal_accounting.entities.household.HouseholdEntity;
import app.personal_accounting.entities.household.HouseholdGoalEntity;
import app.personal_accounting.models.dtos.HouseholdGoalDto;
import app.personal_accounting.models.requests.CreateHouseholdGoalRequest;
import app.personal_accounting.models.requests.UpdateHouseholdGoalRequest;
import app.personal_accounting.repositories.HouseholdGoalRepository;
import app.personal_accounting.repositories.HouseholdRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.NoSuchElementException;

@Service
public class HouseholdGoalsService {
    private final HouseholdGoalRepository goals;
    private final HouseholdRepository households;

    public HouseholdGoalsService(HouseholdGoalRepository goals, HouseholdRepository households) {
        this.goals = goals; this.households = households;
    }

    public Page<HouseholdGoalDto> list(Long householdId, int page, int size, String sort) {
        Pageable pageable = buildPageable(page, size, sort);
        return goals.findByHousehold_Id(householdId, pageable).map(this::toDto);
    }

    public HouseholdGoalDto get(Long householdId, Long id) {
        HouseholdGoalEntity e = goals.findById(id).orElseThrow(() -> new NoSuchElementException("Goal not found"));
        if (e.getHousehold() == null || !e.getHousehold().getId().equals(householdId)) {
            throw new NoSuchElementException("Goal not found");
        }
        return toDto(e);
    }

    public HouseholdGoalDto create(Long householdId, CreateHouseholdGoalRequest req) {
        HouseholdEntity h = households.findById(householdId).orElseThrow(() -> new NoSuchElementException("Household not found"));
        HouseholdGoalEntity e = HouseholdGoalEntity.builder()
                .household(h)
                .name(req.getName())
                .targetAmount(parse(req.getTargetAmount()))
                .savedAmount(parse(req.getSavedAmount() != null ? req.getSavedAmount() : "0.00"))
                .dueDate(req.getDueDate())
                .build();
        e = goals.save(e);
        return toDto(e);
    }

    public HouseholdGoalDto update(Long householdId, Long id, UpdateHouseholdGoalRequest req) {
        HouseholdGoalEntity e = goals.findById(id).orElseThrow(() -> new NoSuchElementException("Goal not found"));
        if (e.getHousehold() == null || !e.getHousehold().getId().equals(householdId)) {
            throw new NoSuchElementException("Goal not found");
        }
        if (req.getName() != null) e.setName(req.getName());
        if (req.getTargetAmount() != null) e.setTargetAmount(parse(req.getTargetAmount()));
        if (req.getSavedAmount() != null) e.setSavedAmount(parse(req.getSavedAmount()));
        e.setDueDate(req.getDueDate());
        e = goals.save(e);
        return toDto(e);
    }

    public void delete(Long householdId, Long id) {
        HouseholdGoalEntity e = goals.findById(id).orElseThrow(() -> new NoSuchElementException("Goal not found"));
        if (e.getHousehold() == null || !e.getHousehold().getId().equals(householdId)) {
            throw new NoSuchElementException("Goal not found");
        }
        goals.deleteById(id);
    }

    private Pageable buildPageable(int page, int size, String sort) {
        if (size <= 0) size = 20; if (page < 0) page = 0;
        if (sort == null || sort.isBlank()) return PageRequest.of(page, size);
        String[] parts = sort.split(",");
        Sort s = (parts.length >= 2 && parts[1].equalsIgnoreCase("desc")) ? Sort.by(parts[0]).descending() : Sort.by(parts[0]).ascending();
        return PageRequest.of(page, size, s);
    }

    private HouseholdGoalDto toDto(HouseholdGoalEntity e) {
        return new HouseholdGoalDto(
                e.getId(),
                e.getHousehold() != null ? e.getHousehold().getId() : null,
                e.getName(),
                e.getTargetAmount() != null ? e.getTargetAmount().toPlainString() : null,
                e.getSavedAmount() != null ? e.getSavedAmount().toPlainString() : null,
                e.getDueDate()
        );
    }

    private BigDecimal parse(String s) {
        try { return new BigDecimal(s); } catch (Exception ex) { throw new IllegalArgumentException("Invalid decimal value"); }
    }
}

