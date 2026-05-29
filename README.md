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
bun install
```

### 2. Run with Hot-Reloading (Development)

You can run the environment with hot-reloading using either **Local Workspace + Docker Infra** or **Fully Containerized Docker**.

#### Option A: Local Development Setup (Recommended for speed)
Runs database and message broker dependencies in Docker, while running Node/TS services locally under Bun with instant hot reloading.

1. **Start infrastructure containers**:
   ```bash
   bun run infra
   ```
2. **Start all microservices concurrently** (in a new terminal):
   ```bash
   bun run dev
   ```

#### Option B: Docker Compose Development Setup
Runs both infrastructure and microservices inside Docker containers with mounted host volumes and hot reloading.

```bash
docker compose -f docker-compose.dev.yml up --build
```

### 3. Run Production Build (Static Containerized)
To build and run production-ready static containers (without hot-reloading):
```bash
docker compose up --build
```

### 4. Run Tests
Ensure MongoDB is running locally (or via Docker), then execute:
```bash
npm test
```

### 5. Port Mappings
* **API Gateway (Main Entrypoint):** `http://localhost:3000`
* **Auth Service:** `http://localhost:3006`
* **Catalog Service:** `http://localhost:3001`
* **Orders Service:** `http://localhost:3002`
* **Payments Service:** `http://localhost:3003`
* **Cart Service:** `http://localhost:3005`
* **Grafana Dashboard:** `http://localhost:3004`

---

## 🎯 Production Considerations

- **Observability:** Structured logging per service for easier debugging in distributed traces.
- **Resilience:** Circuit breakers implemented at the Gateway level to prevent cascading failures.
- **Scalability:** Stateless services allow for horizontal scaling via Kubernetes or ECS.

---

## ⚖️ License

MIT - See [LICENSE](LICENSE) for details.
