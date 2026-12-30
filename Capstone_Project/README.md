# AgriDirect – Agriculture Marketplace Platform

**Wipro TalentNext (WTN) Phase 2 – Full Stack Development Capstone Project**

## Project Overview

AgriDirect is a full-stack agriculture marketplace application developed using **Java, Spring Boot Microservices, React JS, and MySQL**. The platform provides a digital marketplace that connects farmers directly with customers, retailers, and wholesalers, enabling them to buy and sell agricultural products without unnecessary intermediaries.

The application provides features such as farmer registration, product management, category-based browsing, inventory management, shopping cart, order processing, payment simulation, and order tracking.

The project demonstrates the practical implementation of full-stack development concepts, microservices architecture, RESTful API development, database integration, authentication, and inter-service communication.

## Objectives

- Develop a centralized digital marketplace for agricultural products.
- Enable farmers to list and manage their agricultural products.
- Allow customers, retailers, and wholesalers to browse and purchase products.
- Implement secure authentication and role-based access control.
- Maintain product availability through inventory management.
- Simplify order placement, payment processing, and delivery tracking.
- Apply microservices architecture for modular and scalable development.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React JS, Vite, JavaScript, HTML5, CSS3 |
| Backend | Java, Spring Boot, Spring Web |
| Architecture | Spring Boot Microservices |
| API Development | RESTful APIs |
| Security | Spring Security, JWT, BCrypt |
| Database | MySQL, Spring Data JPA, Hibernate |
| Service Discovery | Netflix Eureka |
| API Gateway | Spring Cloud Gateway |
| Messaging | Apache Kafka |
| Testing | JUnit 5, Mockito |
| API Documentation | Swagger / OpenAPI |
| Build Tool | Maven |
| Version Control | Git, GitHub |

## System Architecture

The application follows a microservices-based architecture in which different business functionalities are developed as independent services.

### Backend Services

1. **Auth Service:** Handles user registration, login, JWT authentication, and role-based authorization.
2. **Farmer Service:** Manages farmer profiles, farm information, and sales reports.
3. **Product Service:** Handles agricultural product listings, categories, searching, filtering, and pricing.
4. **Inventory Service:** Manages product stock, stock reservations, restocking, and inventory updates.
5. **Order Service:** Handles shopping orders, order status, cancellation, and delivery tracking.
6. **Payment Service:** Manages simulated UPI, card, net banking, and cash-on-delivery transactions.
7. **Notification Service:** Handles user notifications and event-based updates using Apache Kafka.

### Supporting Components

- **API Gateway:** Provides a centralized entry point for frontend API requests.
- **Eureka Server:** Supports service discovery and registration.
- **Apache Kafka:** Enables asynchronous communication between microservices.
- **Database-per-Service:** Maintains separate databases for individual business services.

## Functional Modules

### 1. User Registration and Authentication
- Registration and login for farmers, customers, retailers, and wholesalers.
- Secure password hashing using BCrypt.
- JWT-based authentication.
- Role-based access control.

### 2. Farmer Profile Management
- Create and update farmer profiles.
- Manage farm name, location, acreage, and farming practices.
- Maintain certification and UPI details.

### 3. Agricultural Product Management
- Add, update, view, and delete agricultural products.
- Manage product descriptions, categories, prices, and availability.
- Support product listings such as organic rice, wheat, fruits, vegetables, pulses, and spices.

### 4. Product Search and Filtering
- Search products using keywords.
- Filter products by category and price.
- Filter organic products.
- Sort products based on price, rating, and latest listings.

### 5. Inventory Management
- Track available product quantities.
- Reserve and release stock during order processing.
- Update inventory after successful orders.
- Generate low-stock alerts.
- Maintain inventory transaction records.

### 6. Shopping Cart and Order Management
- Add and remove products from the shopping cart.
- Calculate order totals using backend product prices.
- Place and manage orders.
- Support order cancellation and stock rollback.

### 7. Payment Management
- Simulated UPI, debit/credit card, net banking, and cash-on-delivery options.
- Generate transaction references.
- Maintain payment records and transaction status.

### 8. Order Tracking
- Track orders through six stages:
  - Placed
  - Confirmed
  - Packed
  - Shipped
  - Out for Delivery
  - Delivered
- Display order status and timestamped updates.

### 9. Farmer Dashboard and Reports
- Display sales and revenue information.
- Monitor available inventory.
- View low-stock products.
- Generate sales reports and export data in CSV format.

### 10. Notification Management
- Generate order and payment notifications.
- Use Kafka-based event communication.
- Provide notification status and unread notification counts.

## Project Structure

```text
AgriDirect/
│
├── api-gateway/
├── eureka-server/
├── auth-service/
├── farmer-service/
├── product-service/
├── inventory-service/
├── order-service/
├── payment-service/
├── notification-service/
│
├── common-events/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── assets/
│   └── package.json
│
├── scripts/
├── docker-compose.yml
└── README.md
```

## API Endpoints

| Module | API Endpoint | Method |
|---|---|---|
| Authentication | `/api/auth/register` | POST |
| Authentication | `/api/auth/login` | POST |
| Products | `/api/products` | GET / POST |
| Products | `/api/categories` | GET |
| Farmers | `/api/farmers/me` | GET / PUT |
| Inventory | `/api/inventory` | GET |
| Inventory | `/api/inventory/reserve` | POST |
| Orders | `/api/orders` | POST |
| Orders | `/api/orders/my` | GET |
| Payments | `/api/payments` | POST |
| Notifications | `/api/notifications/my` | GET |
| Health | `/api/health` | GET |

## Installation and Execution

### Prerequisites

- Java JDK 17 or compatible project-configured version.
- Node.js and npm.
- Maven.
- MySQL (optional for local H2 database mode).
- Apache Kafka (optional for event-driven execution).
- Git.

### Run the Application

**Step 1: Clone the repository**

```bash
git clone <your-github-repository-url>
cd AgriDirect
```

**Step 2: Start the backend services**

```powershell
.\scripts\start-backend.ps1 -Profile local
```

**Step 3: Start the frontend**

Open a new terminal:

```bash
cd frontend
pnpm install
pnpm dev
```

**Step 4: Access the application**

```text
Frontend:       http://localhost:5173
API Gateway:    http://localhost:8080
Eureka Server:  http://localhost:8761
```

**Step 5: Run the case study verification**

```powershell
.\scripts\verify-case-study.ps1
```

## Testing

The application includes testing for important backend functionalities using:

- JUnit 5 for unit testing.
- Mockito for dependency mocking.
- Spring Boot testing support.
- Global exception handling using `@RestControllerAdvice`.
- API validation and error response handling.
- Inventory reservation and rollback testing.

## Expected Outcomes

- A digital platform connecting farmers and buyers.
- Improved accessibility of agricultural products.
- Simplified product and inventory management.
- Efficient order and payment processing.
- Better visibility into farmer sales and stock information.
- Practical demonstration of full-stack and microservices development.

## Conclusion

AgriDirect demonstrates the development of a full-stack agriculture marketplace using modern Java-based backend technologies and React JS. By combining microservices architecture, REST APIs, database management, authentication, and event-driven communication, the platform provides an organized approach to agricultural product trading.

The project applies concepts learned during the Wipro TalentNext Phase 2 training program to a practical real-world business problem.

---

**Project:** AgriDirect – Agriculture Marketplace Platform  
**Program:** Wipro TalentNext Phase 2  
**Domain:** Full Stack Development  
**Backend:** Java, Spring Boot Microservices  
**Frontend:** React JS  
**Database:** MySQL / H2  
**Messaging:** Apache Kafka
A full-stack **Spring Boot Microservices + React JS** agriculture marketplace connecting farmers directly with **customers, retailers, and wholesalers** — eliminating middlemen with live stock management, online payments, Kafka event messaging, and real-time delivery tracking.

---

## Architecture Overview

```mermaid
flowchart TB
    UI["React JS Frontend (Vite :5173)\nMarketplace • Dashboards • Cart • Tracking • Recharts"]
    GW["Spring Cloud API Gateway (:8080)\nRouting • CORS • JWT Validation • X-User-* Headers"]
    EU["Eureka Server (:8761)\nService Discovery"]

    UI --> GW
    GW --> AUTH["AuthService (:8081)\nJWT • BCrypt • Roles"]
    GW --> FARMER["FarmerService (:8082)\nProfiles • Sales Reports"]
    GW --> PROD["ProductService (:8083)\nCategories • Search & Filters"]
    GW --> INV["InventoryService (:8084)\nReserve/Commit/Release • Alerts"]
    GW --> ORDER["OrderService (:8085)\nOrders • Saga Rollback • Tracking"]
    GW --> PAY["PaymentService (:8086)\nUPI / Card / NetBanking / COD"]
    GW --> NOTIF["NotificationService (:8087)\nKafka Consumer • Live Alerts"]

    AUTH -.-> EU
    FARMER -.-> EU
    PROD -.-> EU
    INV -.-> EU
    ORDER -.-> EU
    PAY -.-> EU
    NOTIF -.-> EU

    AUTH --> DB1[("agridirect_auth")]
    FARMER --> DB2[("agridirect_farmer")]
    PROD --> DB3[("agridirect_product")]
    INV --> DB4[("agridirect_inventory")]
    ORDER --> DB5[("agridirect_order")]
    PAY --> DB6[("agridirect_payment")]
    NOTIF --> DB7[("agridirect_notification")]

    KAFKA{{"Apache Kafka (:9092)\nuser-events • product-events • inventory-events • order-events • payment-events"}}
    AUTH --> KAFKA
    PROD --> KAFKA
    INV --> KAFKA
    ORDER --> KAFKA
    PAY --> KAFKA
    KAFKA --> FARMER
    KAFKA --> PROD
    KAFKA --> INV
    KAFKA --> ORDER
    KAFKA --> NOTIF
```

---

## 100-Mark Evaluation Rubric Mapping

| Criterion | Marks | Where Implemented |
|---|---|---|
| Problem understanding & requirements | 10 | All 10 functional modules + Organic Rice case study workflow |
| Frontend development (React) | 15 | 10 polished responsive pages, Recharts analytics, live filters, tracking stepper, CSV export |
| Spring Boot microservices architecture | 20 | 7 domain services + `api-gateway` + `eureka-server` + `common-events` |
| AuthService & JWT security | 10 | BCrypt hashing, JJWT 0.12.5 HS256, Gateway `JwtAuthGatewayFilter`, RBAC roles |
| Database integration & REST APIs | 15 | Database-per-service JPA (`mysql` + zero-setup `local` H2), Swagger/OpenAPI, JPA Specifications |
| Kafka implementation | 10 | 5 event topics (`user`, `product`, `inventory`, `order`, `payment`) with producers/consumers & graceful fallback |
| Testing & exception handling | 10 | JUnit 5 + Mockito tests (`AuthServiceTest`, `InventoryServiceTest`), global `@RestControllerAdvice` (`ApiError`), compensating stock rollback |
| Project demonstration & viva | 10 | Interactive `/architecture` live health page, 1-click demo logins, automated `verify-case-study.ps1` |

---

## Functional Modules

1. **Farmer and Customer Registration** — `FARMER`, `RETAILER`, `CUSTOMER`, `WHOLESALER` roles via AuthService.
2. **Farmer Profile Management** — Farm name, location, state, acreage, farming practice (`ORGANIC`/`NATURAL`/`CONVENTIONAL`), certification, UPI ID.
3. **Agricultural Product Listing** — Full CRUD with quick "100 kg Organic Rice" demo template.
4. **Product Categories** — Rice, Wheat, Vegetables, Fruits, Pulses, Spices.
5. **Product Search and Filtering** — Keyword, category, organic-only toggle, max price, and sorting (`price_asc`, `price_desc`, `newest`, `rating`).
6. **Price and Stock Management** — Live pricing, atomic reserve/commit/release, restock modal, immutable audit ledger, low-stock alerts.
7. **Shopping Cart and Order Placement** — Persistent cart, server-side authoritative price lookup & stock reservation.
8. **Online Payment Management** — Simulated UPI, Card, Net Banking, and COD with `TXN-AGR-*` receipts.
9. **Order Tracking** — 6-stage visual stepper (`PLACED` → `CONFIRMED` → `PACKED` → `SHIPPED` → `OUT_FOR_DELIVERY` → `DELIVERED`) with timestamped timeline.
10. **Farmer Sales Dashboard and Reports** — KPIs, Recharts revenue & stock charts, low-stock counts, CSV report download.

---

## Demo Credentials (One-Click on `/login`)

| Role | Email | Password |
|---|---|---|
| **Farmer** | `ramesh@agridirect.in` | `Farmer@123` |
| **Farmer** | `lakshmi@agridirect.in` | `Farmer@123` |
| **Retailer** | `anita@freshmart.in` | `Retailer@123` |
| **Customer** | `vikram@gmail.com` | `Customer@123` |
| **Wholesaler** | `suresh@grainhub.in` | `Wholesaler@123` |

---

## Running Locally

### Option A: Zero-Setup Local Demo Mode (H2 DB — No MySQL/Docker Required!)
```powershell
# 1. Start all Spring Boot microservices + API Gateway
.\scripts\start-backend.ps1 -Profile local

# 2. Start the React frontend (new terminal)
cd frontend
pnpm dev

# 3. Verify the full Organic Rice Case Study end-to-end
.\scripts\verify-case-study.ps1
```
Open **http://localhost:5173** and check live service health at **http://localhost:5173/architecture**.

To stop all backend services:
```powershell
.\scripts\stop-backend.ps1
```

### Option B: With Local Apache Kafka (KRaft)
```powershell
# Terminal 1: Start Kafka (uses C:\kafka\kafka_2.12-3.8.0)
.\scripts\start-kafka-local.ps1

# Terminal 2: Start backend with Kafka enabled
.\scripts\start-backend.ps1 -Profile local -WithKafka
```

### Option C: Full Stack with MySQL 8 + Apache Kafka (Docker Compose)
```powershell
docker compose up -d
.\scripts\start-backend.ps1 -Profile mysql -WithEureka -WithKafka
```

---

## API Reference (via API Gateway `:8080`)

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Products**: `GET /api/categories`, `GET /api/products?q=rice&category=rice&organic=true`, `POST /api/products`, `PATCH /api/products/{id}/price`
- **Farmers**: `GET /api/farmers`, `GET /api/farmers/me`, `PUT /api/farmers/me`, `GET /api/farmers/dashboard`
- **Inventory**: `GET /api/inventory`, `GET /api/inventory/product/{id}`, `POST /api/inventory/reserve`, `POST /api/inventory/product/{id}/restock`, `GET /api/inventory/product/{id}/ledger`
- **Orders**: `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders/farmer`, `PATCH /api/orders/{id}/status`, `POST /api/orders/{id}/cancel`
- **Payments**: `POST /api/payments`, `GET /api/payments/order/{orderId}`, `GET /api/payments/my`
- **Notifications**: `GET /api/notifications/my`, `GET /api/notifications/my/unread-count`, `PATCH /api/notifications/{id}/read`
- **Health**: `GET /api/health`