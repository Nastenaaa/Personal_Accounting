package app.personal_accounting.patterns.state;

public interface AccountState {
    void validate(AccountOperation operation);
}

