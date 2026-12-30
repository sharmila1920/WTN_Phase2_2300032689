# Day 13 — GenAI and Backend Evaluation

Complete exercises covering:
1. GenAI-generated REST API test cases
2. Exception explanation & debugging steps (`LazyInitializationException`, `FeignException$ServiceUnavailable`)
3. Verified SQL queries
4. Spring Boot service class code review & improvements

Full write-up: [`GENAI_EVALUATION.md`](../../Capstone_Project/documentation/GENAI_EVALUATION.md)
SQL script: [`03_practice_queries.sql`](../../Capstone_Project/database/03_practice_queries.sql)

## Exercise 13. GenAI and Backend Evaluation

In simple words: I use a GenAI tool as a learning assistant to prepare API test cases, understand errors, draft SQL queries and review code. I still check the generated suggestions and run the code to confirm that the results are correct.

1. Generate REST test cases: ask GenAI for positive, negative, boundary and authorization test cases for each endpoint; review them against the API contract before use.
2. Explain an exception: provide the complete stack trace and relevant code, remove secrets, and ask for the root cause and ordered debugging checks.
3. Generate SQL: ask for a query, table assumptions and explanation; run it against the actual schema and compare returned rows.
4. Review a service class: ask for validation, transaction, exception, performance, security and maintainability issues; verify every suggestion before changing code.
5. Mini-project: combine the Student, Course and Marks services with Eureka, Gateway, Kafka, Resilience4J, MySQL, Swagger and tests.
