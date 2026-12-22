# LUXORA | Luxury E-Commerce Store

A full-stack, multi-category e-commerce web application built to deliver a smooth and elegant online shopping experience.

**Live Demo:** https://codealphaecommercestore-ten.vercel.app/  
**GitHub Repository:** https://github.com/engnourhan2008/CodeAlpha_EcommerceStore

---

## Overview

LUXORA is a luxury-inspired online shopping platform developed as part of the CodeAlpha Full Stack Development Internship.

The application allows customers to browse products, search by category, manage shopping carts and wishlists, place orders, and test online payments.

## Features

### Customer Experience
- User registration and authentication.
- Browse products across multiple categories.
- Product search and details.
- Shopping cart management.
- Personal wishlist.
- Checkout and order placement.
- Cash on Delivery.
- Paymob card payment integration (Sandbox).
- Order history and payment status.

### Payment Integration
- Paymob payment gateway integration.
- Backend payment notification handling.
- Payment status verification.
- Order status updates after successful payment.
- Stock management.

**Note:** Online payments are configured for Sandbox testing, not live financial transactions.

## Technologies Used

### Frontend
- React 19
- Vite
- JavaScript (ES6+)
- React Router
- Axios
- Bootstrap 5
- Lucide React
- CSS3

### Backend
- Node.js
- Express.js
- MySQL
- MySQL2
- JWT Authentication
- bcryptjs

### Deployment & Services
- Vercel
- Layerbase MariaDB
- Paymob Sandbox

## Project Structure

```text
CodeAlpha_EcommerceStore/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── data/
│       ├── pages/
│       └── services/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── services/
│
├── database/
├── postman/
├── .gitignore
├── package.json
├── vercel.json
└── README.md
```

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/engnourhan2008/CodeAlpha_EcommerceStore.git

cd CodeAlpha_EcommerceStore
```

### 2. Install dependencies

Frontend:

```bash
cd client
npm install
```

Backend:

```bash
cd ../server
npm install
```

### 3. Database Configuration

- Install MySQL or configure a compatible MariaDB database.
- Create a database named `luxora_db`.
- Import the database schema.
- Configure the database connection through environment variables.

### 4. Environment Variables

Create a `.env` file inside the `server` directory.

Configure the required variables:

```env
PORT=5000

DB_HOST=localhost
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=luxora_db

JWT_SECRET=your_private_jwt_secret

PAYMOB_BASE_URL=https://accept.paymob.com
PAYMOB_SECRET_KEY=your_paymob_secret_key
PAYMOB_PUBLIC_KEY=your_paymob_public_key
PAYMOB_HMAC_SECRET=your_paymob_hmac_secret
PAYMOB_INTEGRATION_ID=your_paymob_integration_id

PAYMOB_NOTIFICATION_URL=your_webhook_url
PAYMOB_REDIRECTION_URL=your_frontend_payment_result_url
```

If using a hosted database, configure `DATABASE_URL` according to the backend database configuration.

**Security:** Never commit `.env` files, passwords, JWT secrets, or payment credentials to GitHub.

### 5. Run the Backend

```bash
cd server
npm run dev
```

Backend default address:

```text
http://localhost:5000
```

### 6. Run the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Vite default address:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieve products |
| GET | `/api/products/:id` | Retrieve product details |
| POST | `/api/auth/register` | Register a customer |
| POST | `/api/auth/login` | Authenticate a customer |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders/my-orders` | Retrieve customer orders |
| GET | `/api/orders/:id/status` | Check order payment status |
| POST | `/api/orders/paymob/webhook` | Process payment notifications |

Additional wishlist and product-management endpoints are available in the backend routes.

## Testing

The project includes a Postman API collection.

Frontend quality checks:

```bash
cd client
npm run lint
npm run build
```

## Future Improvements

- Enhanced admin dashboard and management tools.
- Advanced product filtering and sorting.
- Product reviews and ratings.
- Improved order tracking.
- Additional payment options.
- Analytics and reporting.

## Author

**Nourhan Mahmoud**  
Full Stack Development Learner

GitHub: https://github.com/engnourhan2008

---

**LUXORA — Discover Elegance. Experience Luxury.**
