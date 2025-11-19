package app.personal_accounting.repositories;

import app.personal_accounting.entities.TransactionAttachmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionAttachmentRepository extends JpaRepository<TransactionAttachmentEntity, Long> {
    List<TransactionAttachmentEntity> findByTransaction_Id(Long transactionId);
}

