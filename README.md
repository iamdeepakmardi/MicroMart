# 🛒 MicroMart

**Scalable E-Commerce Platform built with a Distributed Microservices Architecture.**

MicroMart is a production-realistic e-commerce backend designed to demonstrate high availability, service decoupling, and resilient distributed state management.

---

## 🏗 Architecture Overview

MicroMart follows a **Choreography-based SAGA transaction pattern** using **NATS Streaming** for distributed event orchestration and an **API Gateway** for centralized request routing.

```mermaid
graph TD
    Client[Client App] --> Gateway[API Gateway]
    
    subgraph "Core Services"
        Gateway --> AuthSvc[Auth Service]
        Gateway --> CatalogSvc[Catalog Service]
        Gateway --> OrderSvc[Order Service]
        Gateway --> CartSvc[Cart Service]
        Gateway --> PaymentSvc[Payments Service]
    end
    
    subgraph "Infrastructure & Databases"
        AuthSvc --> AuthDB[(MongoDB)]
        CatalogSvc --> CatalogDB[(MongoDB)]
        OrderSvc --> OrderDB[(MongoDB)]
        CartSvc --> CartDB[(Redis)]
        PaymentSvc --> PaymentDB[(MongoDB)]
    end
    
    subgraph "Event Bus & Workers"
        Bus[NATS Streaming]
        ExpSvc[Expiration Service]
        
        OrderSvc <-->|Events| Bus
        CatalogSvc <-->|Events| Bus
        PaymentSvc <-->|Events| Bus
        ExpSvc <-->|Events| Bus
        ExpSvc -->|Delay Jobs| RedisQueue[(Redis / Bull)]
    end
```

---

## 🚀 Key Engineering Challenges Solved

### 1. Distributed State Synchronization
Managing a shopping cart across multiple sessions while ensuring low-latency state operations. Cart data is stored inside a highly-available **Redis** cache, allowing quick operations before checkout.

### 2. API Gateway Pattern
Implemented a central **API Gateway** to handle routing based on paths and methods, acting as the single entrance point to protect the internal microservices structure:
* `/api/users/*` -> Auth Service
* `/api/products/*`, `/api/catalog/*` -> Catalog Service
* `/api/orders/*` -> Orders Service
* `/api/payments/*` -> Payments Service
* `/api/cart/*` -> Cart Service

### 3. Event-Driven Consistency (SAGA)
Using NATS Streaming to broadcast events and manage order lifecycle phases (Created, Awaiting Payment, Complete, Cancelled) asynchronously, avoiding tight runtime coupling between services.

---

## 💻 Tech Stack

- **Backend:** Node.js, TypeScript, Express
- **Database:** MongoDB (Auth, Catalog, Orders, Payments), Redis (Cart, Expiration Queue)
- **Event Bus:** NATS Streaming
- **DevOps & Monitoring:** Docker, Docker Compose, Prometheus, Grafana

---

## 🛠️ Setup & Development

### 1. Clone & Install
```bash
git clone https://github.com/belikedeep/MicroMart.git
cd MicroMart
npm install
```

### 2. Run Tests
Ensure MongoDB is running locally (or via Docker), then execute:
```bash
npm test
```

### 3. Run with Docker Compose
```bash
docker-compose up --build
```

### 4. Port Mappings
* **API Gateway (Main Entrypoint):** `http://localhost:3000`
* **Auth Service:** `http://localhost:3006`
* **Catalog Service:** `http://localhost:3001`
* **Orders Service:** `http://localhost:3002`
* **Payments Service:** `http://localhost:3003`
* **Cart Service:** `http://localhost:3005`
* **Grafana Dashboard:** `http://localhost:3004`

---

## ⚖️ License

MIT - See [LICENSE](LICENSE) for details.
