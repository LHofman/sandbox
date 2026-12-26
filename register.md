# By Language/Framework

## MongoDB

- [tests](/TS/Node/General/tests/MongoDB/)

## MySQL

- [JSON Table](/TS/Node/General/src/MySQL/json-table.test.ts)
- [Upsert](/TS/Node/General/src/MySQL/upsert.test.ts)

## PHP

- PHP Functions
  - [Unserialize](/php/v7.4/tests/PHPFunctions/UnserializeTest.php)

## Ruby

### Rails

- [src](/Ruby/Rails/app)
  - [tests](/Ruby/Rails/test)

## TypeScript

### Node.js

- mysql2
  - [Transactions](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/)
- [RxJS](/TS/Node/General/src/RxJS/)
- [Sequelize](https://sequelize.org/)
  - [Model](/TS/Node/General/src/Sequelize/Basics/User.ts)
  - [Using the Model](/TS/Node/General/src/Sequelize/Basics/UserRepository.ts)
  - [Associations](/TS/Node/General/src/Sequelize/Associations)
  - [Transactions](/TS/Node/General/src/Sequelize/Transaction)

#### GraphQL

- [src](/TS/Node/GraphQL/src/)

#### NestJS

- [src](/TS/Node/NestJS/src/Basics/)
  - TypeORM
    - typeorm-transactional
      - [initialize](/TS/Node/NestJS/src/main.ts)
      - [add datasource](/TS/Node/NestJS/src/app.module.ts)
      - [use decorator](/TS/Node/NestJS/src/Basics/Service/tasks.Service.ts)
- [GraphQL](/TS/Node/NestJS/src/GraphQL/)

### React

- [src](/TS/React/src/Basics/)
- [GraphQL](/TS/React/src/GraphQL/)
  - [server](/TS/Node/GraphQL/src/serverForFrontEnd.ts)

# By Architecture/Pattern

## DDD

### Authorization

- [src](/TS/Node/General/src/DDD/Authorization/)
  - [tests](/TS/Node/General/tests/DDD/Authorization/)

## Persistence Patterns

- Database Transactions
  - Demarcation
    - [Programmatic Demarcation](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/Demarcation/ProgrammaticDemarcation.ts)
      - [Sequelize: Unmanaged Transaction](/TS/Node/General/src/Sequelize/Transaction/UnmanagedTransaction.ts)
    - [Callback-scoped](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/Demarcation/CallbackScopedTransaction.ts)
      - [Sequelize: Managed Transaction](/TS/Node/General/src/Sequelize/Transaction/ManagedTransaction.ts)
        - [Sequelize: Managed Transaction with CLS](/TS/Node/General/src/Sequelize/Transaction/ManagedTransactionWithCLS.ts)
    - [Declarative Demarcation](/TS/Node/NestJS/src/Basics/Service/tasks.Service.ts) (NestJS)
  - Scope
    - [Request Transaction](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/Scope/RequestTransaction.ts)
    - [Late Transaction](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/Scope/LateTransaction.ts)
    - [Long Transaction](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/Scope/LongTransaction.ts)
  - Propagation
    - [Explicit Transaction Passing](/TS/Node/General/src/Sequelize/Transaction/UnmanagedTransaction.ts) (Sequelize)
    - [Ambient / Implicit Transaction](/TS/Node/General/src/Sequelize/Transaction/ManagedTransactionWithCLS.ts) (Sequelize, CLS)
    - [Propagation Rules](/TS/Node/NestJS/src/Basics/Service/tasks.Service.ts) (NestJS)
    - [Transaction Manager](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/transaction/jta/JtaTransactionManager.html) (Java, Spring - Direct Docs, no sandbox code)
  - Isolation Levels
    - [Read Uncommitted](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/IsolationLevels/ReadUncommittedTransactionIsolationLevel.test.ts)
    - [Read Committed](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/IsolationLevels/ReadCommittedTransactionIsolationLevel.test.ts)
    - [Repeatable Read](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/IsolationLevels/RepeatableReadTransactionIsolationLevel.test.ts)
    - [Serializable](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/IsolationLevels/SerializableTransactionIsolationLevel.test.ts)
  - [Savepoints](/TS/Node/General/src/PersistencePatterns/DatabaseTransactions/TransactionSavepoint.ts)

## Programming Paradigms

- [Reactive Programming](/TS/Node/General/src/RxJS/) (TS - Node - RxJS)

# By Book

## Secure By Design

- [src](/TS/Node/General/src/SecureByDesign/)
  - [tests](/TS/Node/General/tests/SecureByDesign/)

# By Kata

## Katas

### I18nPuzzles

- [I18n Puzzle 2 in PHP](/php/v7.4/src/Kata/I18nPuzzles/Puzzle2.php)
  - [Tests](/php/v7.4/tests/Kata/I18nPuzzles/Puzzle2Test.php)
- [I18n Puzzle 3 in TypeScript](/TS/Node/General/src/Kata/I18nPuzzles/Puzzle3.ts)
  - [Tests](/TS/Node/General/tests/Kata/I18nPuzzles/Puzzle3.test.ts)

### Coin Change Kata

- [Coin Change Kata in TypeScript](/TS/Node/General/src/Kata/CoinChangeKata/CoinChangeKata.ts)
  - [Tests](/TS/Node/General/tests/Kata/CoinChangeKata/CoinChangeKata.test.ts)
