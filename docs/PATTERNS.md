# Реалізовані Патерни Проєктування

- **State + Flyweight (Стан + Легковаговик)**
  - Застосовано в `web-api/src/main/java/app/personal_accounting/services/TransactionService.java`.
  - Реалізації станів: `web-api/src/main/java/app/personal_accounting/patterns/state/*`.
  - Фабрика `AccountStateFactory` кешує об’єкти станів (flyweight) та використовується для валідації змін транзакцій.
  - Поведінка: для станів `FROZEN` та `CLOSED` спроби створення/оновлення/видалення транзакцій викликають помилку: **"Рахунок заблоковано для витрат"**.

- **Decorator (Декоратор – імпорт/експорт Excel)**
  - Інтерфейс: `web-api/src/main/java/app/personal_accounting/patterns/decorator/excel/TransactionExcelPort.java`
  - Базова реалізація: `BasicTransactionExcelPort` — основна логіка винесена з `TransactionService`.
  - Декоратор: `LoggingTransactionExcelPort` — додає логування при імпорті/експорті.
  - Конфігурація Bean: `web-api/src/main/java/app/personal_accounting/config/ExcelPortConfig.java`.
  - Методи `TransactionService.exportExcel` та `importExcel` делегують роботу порту.

- **Prototype (Прототип)**
  - Використовується в `web-api/src/main/java/app/personal_accounting/patterns/prototype/TransactionPrototype.java` для клонування шаблонної транзакції при імпорті з Excel.

- **Bridge (Міст)**
  - Абстракція `TimeGrouper`: `web-api/src/main/java/app/personal_accounting/patterns/bridge/TimeGrouper.java` та реалізація `MonthlyTimeGrouper`.
  - Використовується у `web-api/src/main/java/app/personal_accounting/services/ReportsService.java` для групування за часовими періодами.
