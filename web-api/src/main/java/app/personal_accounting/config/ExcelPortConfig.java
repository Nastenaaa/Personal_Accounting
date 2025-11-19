package app.personal_accounting.config;

import app.personal_accounting.patterns.decorator.excel.BasicTransactionExcelPort;
import app.personal_accounting.patterns.decorator.excel.LoggingTransactionExcelPort;
import app.personal_accounting.patterns.decorator.excel.TransactionExcelPort;
import app.personal_accounting.repositories.*;
import app.personal_accounting.services.auth.CurrentUserService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ExcelPortConfig {
    @Bean
    public TransactionExcelPort transactionExcelPort(TransactionRepository transactions,
                                                     AccountRepository accounts,
                                                     CategoryRepository categories,
                                                     LoanRepository loans,
                                                     HouseholdGoalRepository householdGoals,
                                                     HouseholdMemberRepository members,
                                                     UserRepository users,
                                                     CurrentUserService currentUserService) {
        var base = new BasicTransactionExcelPort(transactions, accounts, categories, loans, householdGoals, members, users, currentUserService);
        return new LoggingTransactionExcelPort(base);
    }
}

