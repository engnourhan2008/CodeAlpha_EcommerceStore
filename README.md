# LUXORA | Luxury E-Commerce Store

A modern full-stack e-commerce web application designed to provide a smooth and elegant online shopping experience. LUXORA allows customers to explore products, manage their shopping carts and wishlists, place orders, and complete online payments.

## Overview

LUXORA is a multi-category online store featuring a clean user interface, secure authentication, product management, and an integrated payment system using Paymob.

The project was developed as part of the **CodeAlpha Full Stack Development Internship**.

## Features

### Customer Features
- User registration and login.
- Browse products across multiple categories.
- Search and explore products.
- View detailed product information.
- Add and remove products from the shopping cart.
- Manage personal wishlists.
- Checkout using Cash on Delivery or Credit Card.
- Online payment integration with Paymob.
- View order history and payment status.

### Admin Features
- Admin dashboard.
- Add new products.
- Update existing products.
- Delete products.
- Manage product information and stock.

### Payment Features
- Paymob payment integration.
- Secure payment notification handling through webhooks.
- Payment status verification.
- Order status updates after successful payment.
- Stock management after successful transactions.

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
- dotenv

### Payment Gateway
- Paymob Payment Integration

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
│       │   └── admin/
│       └── services/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── services/
│
├── postman/
│   └── collections/
│
├── package.json
└── README.md
```

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/engnourhan2008/CodeAlpha_EcommerceStore.git

cd CodeAlpha_EcommerceStore
```

### 2. Install Dependencies

Install the root dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

### 3. Database Configuration

- Install and run MySQL.
- Create a database named `luxora_db`.
- Configure the database tables required by the backend.
- Update the database connection settings in the server environment file.

### 4. Environment Variables

Create a `.env` file inside the `server` directory.

Configure the required variables:

```env
PORT=5000

DB_HOST=localhost
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=luxora_db

JWT_SECRET=your_jwt_secret

PAYMOB_SECRET_KEY=your_paymob_secret_key
PAYMOB_PUBLIC_KEY=your_paymob_public_key
PAYMOB_HMAC_SECRET=your_paymob_hmac_secret
PAYMOB_INTEGRATION_ID=your_paymob_integration_id

PAYMOB_NOTIFICATION_URL=your_https_webhook_url
PAYMOB_REDIRECTION_URL=http://localhost:5173/payment-result
```

**Important:** Replace the example values with your own credentials. Never upload real API keys, passwords, or environment files to GitHub.

### 5. Run the Backend

Open a terminal inside the `server` directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 6. Run the Frontend

Open another terminal inside the `client` directory:

```bash
npm run dev
```

Vite will display the local development URL, usually:

```text
http://localhost:5173
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get product details |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders/my-orders` | Get customer orders |
| GET | `/api/orders/:id/status` | Check payment status |
| POST | `/api/orders/paymob/webhook` | Handle Paymob notifications |

Additional authentication, wishlist, and product management endpoints are also available.

## Payment Testing

LUXORA supports:
- Cash on Delivery.
- Credit Card payments through Paymob.

For development and testing, use Paymob Sandbox and its official test credentials.

Successful card payments are verified through the backend webhook before the order payment status is updated.

## Testing

The project includes Postman API collections and API testing screenshots.

Frontend checks can be run using:

```bash
cd client
npm run lint
npm run build
```

## Future Improvements

- Product reviews and ratings.
- Advanced filtering and sorting.
- Improved order tracking.
- Additional payment options.
- Enhanced analytics and reporting.

## Author

**Nourhan Mahmoud**

Full Stack Development Learner

GitHub: [@engnourhan2008](https://github.com/engnourhan2008)

Project Repository: [CodeAlpha_EcommerceStore](https://github.com/engnourhan2008/CodeAlpha_EcommerceStore)

---

*LUXORA — Discover Elegance. Experience Luxury.*