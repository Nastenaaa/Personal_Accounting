
Застосунок для персонального обліку фінансів:
- Backend: Spring Boot 3 (Java 21), модулі `web-api` і `data` (JPA + Flyway)
- Frontend: React 18 (Create React App) у директорії `client`
- База даних: PostgreSQL (міграції Flyway у модулі `data`)

## Вимоги
- Java 21 (OpenJDK 21 LTS)
- Maven 3.9+
- Node.js 18+ і пакетний менеджер Yarn або npm
- PostgreSQL 14+
- pgAdmin для виконання SQL-скриптів

## Щоб запустити, необхідно виконати наступні дії:
1) Відкрити pgAdmin і створити БД `personal_accounting` користувачем `postgres` з паролем `admin` (або відредагуйте підключення в `web-api/src/main/resources/application.yml`).
БД можна створити командою: 
```CREATE DATABASE personal_accounting WITH OWNER postgres ENCODING 'UTF8';```

2) Налаштувати TLS для бекенду, для цього:
    1. Знайти keytool, виконавши команду в powershell:
    ```Get-ChildItem -Path "C:\Program Files","C:\Program Files (x86)" -Recurse -Filter keytool.exe -ErrorAction SilentlyContinue | Select-Object -First 1 FullName```
    
    2. Скопіювати шлях, знайти у windows пошуку "Змінні оточення" або "Environment variables", відкрити, знайти Path -> редагувати, додати новий запис із **C:\Program Files\Java\jdk-21\bin** (як приклад, але вставити свій шлях)
    
    3. Виконати ```keytool -genkeypair -alias local-ssl -keyalg RSA -keysize 2048 -storetype PKCS12 ` -keystore    keystore.p12 -validity 3650 ` -dname "CN=localhost, OU=Dev, O=Local, L=Kyiv, S=Kyiv, C=UA" ` -ext   "SAN=dns:localhost,ip:127.0.0.1,ip:::1" ` -ext "KU=digitalSignature,keyEncipherment" ` -ext "EKU=serverAuth" `     -storepass changeit -keypass changeit```
    
    4. Скопіювати файл ```keystore.p12``` (створиться в поточній директорії) у папку **web-api/src/main/resources**
    
    5. В папці resources виконати
    ```keytool -exportcert -alias local-ssl -file local-ssl.cer -keystore keystore.p12 -storetype PKCS12 -storepass changeit``` Це створить публічний сертифікат, щоб браузер не сварився на *This page is not secure...*
    
    6. Натискаємо win + R -> вводимо certmgr.msc
    
    7. В лівій частині знаходимо
    Trusted Root Certification Authorities -> Certificates, на папці Certificates тиснемо правою кнопкою -> All Tasks → Import. Тиснемо next -> вибираємо місцезнаходження файлу local-ssl.cer -> next -> next -> finish. Далі з'явиться модальне вікно про сертифікат -> тиснемо Yes

3) Побудувати та запустити бекенд:
   - `mvn clean install`
   - `cd web-api && mvn spring-boot:run`
   - API буде доступне на `https://localhost:8443/api`
4) Підготувати та запустити фронтенд:
   - `cd client && yarn && yarn start` (або `cd client && npm install && npm start`)
   - Відкрити `http://localhost:3000`
5) Після виконання пункту **Налаштування бази даних** можна буде увійти в систему під користувачем **
ivan.petrenko@example.com** та паролем **password**, вибрати одного із 5 користувачів із файлу seed-data.sql або зареєструвати нового

## Налаштування бази даних
- Файл налаштувань: `web-api/src/main/resources/application.yml`
  - JDBC URL: `jdbc:postgresql://localhost:5432/personal_accounting`
  - Користувач: `postgres`
  - Пароль: `admin`
- Міграції Flyway виконуються автоматично під час старту бекенда з ресурсу `classpath:db/migration` (модуль `data`).
- Початкові дані (опційно):
  - Виконати `data/seed-data.sql` у БД `personal_accounting` після застосування міграцій.

## Імпорт/Експорт транзакцій (опційно)
- Шаблон для імпорту Excel: `templates/transactions_import_example.xlsx`
