package app.personal_accounting.patterns.prototype;

import app.personal_accounting.entities.TransactionEntity;
import app.personal_accounting.entities.account.AccountEntity;
import java.time.OffsetDateTime;

public class TransactionPrototype implements Prototype<TransactionEntity> {
    private final TransactionEntity base;

    public TransactionPrototype(AccountEntity account) {
        this.base = TransactionEntity.builder()
                .account(account)
                .currency(account != null ? account.getCurrency() : null)
                .createdAt(OffsetDateTime.now())
                .updatedAt(OffsetDateTime.now())
                .build();
    }

    private TransactionPrototype(TransactionEntity base) {
        this.base = base;
    }

    @Override
    public TransactionEntity cloneObject() {
        return TransactionEntity.builder()
                .account(base.getAccount())
                .currency(base.getCurrency())
                .createdAt(OffsetDateTime.now())
                .updatedAt(OffsetDateTime.now())
                .build();
    }
}

