# MicroMart

MicroMart is a scalable e-commerce platform built with a distributed microservices architecture, featuring robust routing and independent service management.

## 🚀 Features

- **Microservices Architecture**: Designed with independent, decoupled services mapped through an API Gateway.
- **Service-to-Service Communication**: Reliable asynchronous and synchronous communication between services.
- **Cart & Order Management**: Resilient and robust system handling concurrent state sync and transaction boundaries across services.
- **Scalable**: Built to easily scale individual components based on traffic.

## 💻 Tech Stack

- **Languages**: TypeScript, Node.js
- **Architecture**: Microservices, API Gateway
- **Databases**: PostgreSQL / MongoDB (per service data stores)
- **Containerization**: Docker

## 🛠️ Setup Instructions

1. Clone the repository
   ```bash
   git clone https://github.com/iamdeepakmardi/MicroMart.git
   cd MicroMart
   ```

2. Start services via Docker Compose
   Make sure you have Docker installed and running.
   ```bash
   docker-compose up --build
   ```

3. Access the API
   The API Gateway runs on `http://localhost:3000` by default.

## 🏗 Architecture & Learnings

- Managing distributed transactions and eventual consistency in a decoupled environment.
- Implementing an API Gateway to handle authentication routing and rate limiting.
- Synchronizing state effectively across the Cart and Order domains without creating tight coupling.
