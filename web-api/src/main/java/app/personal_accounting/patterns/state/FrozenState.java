package app.personal_accounting.patterns.state;

public class FrozenState implements AccountState {
    @Override
    public void validate(AccountOperation operation) {
        throw new IllegalStateException("Рахунок заблоковано для витрат");
    }
}

