package app.personal_accounting.repositories;

import app.personal_accounting.entities.household.HouseholdMemberEntity;
import app.personal_accounting.entities.household.HouseholdMemberId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HouseholdMemberRepository extends JpaRepository<HouseholdMemberEntity, HouseholdMemberId> {
    Page<HouseholdMemberEntity> findByHousehold_Id(Long householdId, Pageable pageable);

    Page<HouseholdMemberEntity> findByUser_Id(Long userId, Pageable pageable);

    java.util.Optional<HouseholdMemberEntity> findByHousehold_IdAndUser_Id(Long householdId, Long userId);

    Page<HouseholdMemberEntity> findByUser_IdAndHousehold_NameContainingIgnoreCase(Long userId, String name, Pageable pageable);

    long countByHousehold_Id(Long householdId);
}
