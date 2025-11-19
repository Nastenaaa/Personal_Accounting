package app.personal_accounting.patterns.state;

public class ClosedState implements AccountState {
    @Override
    public void validate(AccountOperation operation) {
        throw new IllegalStateException("Рахунок заблоковано для витрат");
    }
}

