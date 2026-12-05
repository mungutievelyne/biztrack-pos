# BizTrack POS

**Sell smarter. Manage stock. Grow your business.**

BizTrack POS is a web-based Point of Sale and Smart Inventory Management System designed to help small product-based businesses manage sales, products, stock levels, and inventory activity from one workspace.

## Problem Statement

Small businesses often manage sales and inventory manually or through disconnected tools. This can make it difficult to track stock accurately, monitor sales, and understand business performance.

BizTrack POS brings essential sales and inventory operations together in one application.

## Solution

BizTrack POS provides a centralized workspace where a business can manage its product catalogue, process sales, monitor stock, and record inventory movements.

## Features

### Point of Sale
- Browse available products.
- Add products to a shopping cart.
- Calculate transaction totals.
- Select a payment method.
- Complete sales and generate receipt records.

### Product and Inventory Management
- Create products with SKU, category, cost price, and selling price.
- View product inventory.
- Edit product information.
- Deactivate products.
- Restock products.

### Sales Management
- Record completed sales.
- Store receipt numbers and payment methods.
- Retrieve sales records and their items.
- Update stock automatically when a sale is completed.

### Inventory Tracking
- Record restocking activities.
- Record stock deductions resulting from sales.
- Maintain stock movement history.
- Configure minimum stock levels.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | class-validator, class-transformer |
| Testing | Vitest, Supertest |
| Version control | Git and GitHub |

## Architecture

The application uses a frontend/backend architecture.

1. The React frontend provides the POS interface.
2. The frontend communicates with the NestJS API through HTTP requests.
3. The backend validates requests and executes business logic.
4. Prisma communicates with the PostgreSQL database.
5. Sales and stock changes are persisted in the database.

## Database Design

The database contains the following main models:

- **User:** Stores user information and role.
- **Category:** Organizes products.
- **Product:** Stores SKU, prices, stock quantity, and category relationship.
- **Sale:** Stores receipt number, totals, payment method, and cashier.
- **SaleItem:** Stores products and quantities belonging to a sale.
- **StockMovement:** Records stock changes.
  
The database uses relational modelling. Products reference categories through a foreign key. Sales and sale items are also related, preserving transaction details.

### Roles and payment methods

Defined user roles:
- ADMIN
- CASHIER

Supported payment methods:
- CASH
- MPESA
- CARD
- OTHER

## Project Structure

```text
biztrack-pos/
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── categories/
│   │   ├── products/
│   │   ├── sales/
│   │   ├── stock-movements/
│   │   └── prisma/
│   └── .env.example
├── client/
│   └── src/
│       ├── App.tsx
│       ├── App.css
│       └── api.ts
├── CONTRIBUTIONS.md
├── DEPLOYMENT.md
└── README.md
```

## Local Setup

### Requirements

- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mungutievelyne/biztrack-pos.git
cd biztrack-pos
```

### 2. Install backend dependencies

```bash
cd api
npm install
```

### 3. Configure the database

Create your environment file:

```bash
cp .env.example .env
```

Set `DATABASE_URL` in `api/.env` to your PostgreSQL connection string.

Never commit your real `.env` file.

### 4. Generate Prisma Client and apply migrations

```bash
npx prisma generate
npx prisma migrate deploy
```

### 5. Start the backend

```bash
npm run start:dev
```

The API runs on port 3000 by default.

### 6. Install frontend dependencies

Open another terminal:

```bash
cd biztrack-pos/client
npm install
```

### 7. Start the frontend

```bash
npm run dev
```

Open the Vite development URL, normally:

`http://localhost:5173`

The Vite development proxy forwards `/api` requests to the backend.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | List categories |
| POST | `/categories` | Create a category |
| GET | `/products` | List products |
| GET | `/products/:id` | Get one product |
| POST | `/products` | Create a product |
| PATCH | `/products/:id` | Update a product |
| DELETE | `/products/:id` | Deactivate a product |
| GET | `/sales` | List sales |
| GET | `/sales/:id` | Get one sale |
| POST | `/sales` | Create a sale |
| GET | `/stock-movements` | List stock movements |
| POST | `/stock-movements/restock` | Restock a product |

The API endpoints are served at the backend origin. During local frontend development, the Vite proxy makes them accessible through `/api`.

## Testing

Backend production build:

```bash
cd api
npm run build
```

Backend unit tests:

```bash
npm test
```

Backend end-to-end tests:

```bash
npm run test:e2e
```

Frontend production build:

```bash
cd client
npm run build
```

### Verification results

The following checks were run during project verification:

- Backend build: passed.
- Backend unit tests: 1 test passed.
- Backend end-to-end tests: 1 test passed.
- Frontend production build: passed.

Manual functional checks were also performed for checkout, restocking, adding products, and editing products against the connected database.

## Security and Current Limitations

- Environment credentials must be stored outside version control.
- Authentication and authorization workflows are not yet implemented.
- User roles are defined in the database schema but are not yet enforced through a login and permissions workflow.
- The current application uses a test cashier record for certain POS operations.
- Production deployment should include proper authentication, authorization, and production environment configuration.

## Future Improvements

- User login and role-based access control.
- More comprehensive automated tests.
- Advanced sales reports and analytics.
- Low-stock notifications.
- Receipt printing and export.
- Production deployment and monitoring.

## Author

**Evelyne Munguti**

GitHub: [@mungutievelyne](https://github.com/mungutievelyne)

## License

This project was developed as an individual capstone project.
