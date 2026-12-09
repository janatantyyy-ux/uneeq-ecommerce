# MIRA | E-Commerce Website with Payment Sandbox

MIRA is a full-stack beauty and self-care e-commerce application built as part of a Web Development internship project.

The application provides a public storefront where visitors can browse products, customers can create accounts and place test orders, and administrators can manage products, inventory, and customer orders.

MIRA uses a clearly identified mock payment sandbox. **No real card payments or real-money transactions are processed.**

---

## Features

### Public Storefront

Visitors can:

- Browse the product catalog
- View featured products
- Browse by category
- Search products
- Filter products by category and price
- Sort products
- Browse paginated product results
- Open product details
- View prices and stock
- Add products to the shopping bag
- Change quantities
- Remove products from the bag

Visitors can browse and use the cart without an account. An account is required for checkout.

### Customer Accounts

Customers can:

- Create an account
- Log in and log out
- Maintain a private authenticated session
- Complete sandbox checkout
- Place test orders
- View their own order history
- Open individual order details
- View payment and fulfillment status

Each customer can access only orders associated with their authenticated account.

### Shopping Bag

The shopping bag supports:

- Adding products
- Removing products
- Increasing and decreasing quantities
- Stock-aware quantities
- Subtotal calculation
- Shipping calculation during checkout

The server validates the products, prices, quantities, and stock again during checkout rather than trusting cart values from the browser.

---

## Sandbox Checkout

MIRA uses a mock payment system called:

`MIRA_TEST_PAY`

The checkout is clearly marked as:

**SANDBOX / TEST MODE**

No external payment processor is contacted and no real card is charged.

### Test Payment Flow

1. The authenticated customer submits shipping information and cart items.
2. The Express backend retrieves the products from MongoDB.
3. The server validates product availability and stock.
4. Product prices are taken directly from MongoDB.
5. The server calculates the subtotal, shipping cost, and total.
6. MIRA generates a test payment reference.
7. The mock test payment is recorded as successful.
8. A payment status event is saved in MongoDB.
9. Product inventory is reduced.
10. The completed order is stored for the authenticated customer.
11. The customer receives an order confirmation.
12. No real money is processed.

Orders of at least $60 receive complimentary test shipping. Smaller orders use a $5 test shipping charge.

---

## Payment Status & Webhook Explanation

The internship version of MIRA intentionally uses a controlled mock payment flow instead of real-money processing.

For a production payment integration, the expected webhook flow would be:

1. A payment provider processes the transaction.
2. The payment provider sends a signed webhook event to the backend.
3. The backend verifies the webhook signature.
4. The backend matches the payment reference to the correct order.
5. The verified event determines the stored payment status.
6. Successful, failed, canceled, or refunded events update the order accordingly.

MIRA documents this production-style flow while keeping the actual project safe and test-only.

---

## Customer Orders

Authenticated customers can:

- View previous orders
- View order numbers
- View order dates
- View totals
- View fulfillment status
- Open detailed order information
- View the associated test-payment reference

Customers cannot use the protected customer order routes to retrieve another customer's orders.

---

## Administrator Dashboard

The administrator account has access to a separate store-management interface.

### Product Management

Administrators can:

- View products
- Add products
- Edit products
- Update descriptions
- Update prices
- Update comparison prices
- Update stock
- Change product images
- Add product badges
- Mark products as featured
- Mark products as new arrivals
- Delete eligible products

Products referenced by an existing order are protected from deletion. Their stock can instead be set to zero.

### Order Management

Administrators can:

- View customer test orders
- Filter orders by status
- Review customers and totals
- Change fulfillment status

Supported statuses:

- Processing
- Shipped
- Delivered
- Canceled

### Store Summary

The administrator dashboard displays:

- Product count
- Order count
- Customer count
- Low-stock count
- Test revenue

All revenue shown represents demonstration orders only.

---

## Authorization

MIRA separates permissions between visitors, customers, and administrators.

### Visitor

A visitor can:

- Browse
- Search
- Filter
- Sort
- View products
- Use the shopping bag

### Customer

A customer can additionally:

- Complete test checkout
- Create orders
- Access their own order history

### Administrator

An administrator can additionally:

- Access the admin dashboard
- Create products
- Edit products
- Delete eligible products
- Manage stock
- View customer orders
- Update order statuses

Administrator permissions are enforced by the Express backend, not only by hiding frontend controls.

---

# Tech Stack

## Frontend

- HTML5
- CSS3
- Vanilla JavaScript
- Responsive custom UI

## Backend

- Node.js
- Express.js

## Database

- MongoDB Atlas
- MongoDB Node.js Driver

## Authentication

- bcryptjs
- JSON Web Tokens
- HTTP-only authentication cookies

## Payment

- Custom mock payment sandbox
- No real-money processing

## Deployment

- Railway

---

# Application Architecture

MIRA uses a client-server architecture:

Browser → HTML/CSS/JavaScript → Express API → MongoDB Atlas

The browser manages the user interface and local shopping-bag state.

The Express backend is responsible for:

- Authentication
- Authorization
- Product data
- Server-side checkout validation
- Inventory management
- Order creation
- Payment-status recording
- Administrator operations

MongoDB Atlas provides persistent storage.

---

# Database Schema

MIRA uses the MongoDB database:

`mira`

The primary collections are:

- `users`
- `products`
- `orders`
- `paymentEvents`

---

## Users Collection

A user contains fields such as:

- `_id`
- `name`
- `email`
- `passwordHash`
- `role`
- `createdAt`
- `updatedAt`

Supported roles:

- `customer`
- `admin`

The user's real password is never stored directly.

---

## Products Collection

A product contains fields such as:

- `_id`
- `name`
- `slug`
- `category`
- `description`
- `details`
- `price`
- `compareAtPrice`
- `stock`
- `featured`
- `newArrival`
- `badge`
- `image`
- `createdAt`
- `updatedAt`

---

## Orders Collection

An order contains information such as:

- `_id`
- `orderNumber`
- `userId`
- Customer shipping information
- Purchased items
- Subtotal
- Shipping
- Total
- Currency
- Order status
- Payment information
- Created date
- Updated date

Each order's `userId` associates the order with the authenticated customer who created it.

Order items also store the purchased product information used during checkout.

---

## Payment Events Collection

MIRA separately records the result of the mock payment process.

Payment events contain information such as:

- `_id`
- `orderId`
- `orderNumber`
- `provider`
- `eventType`
- `paymentStatus`
- `reference`
- `payload`
- `createdAt`

The current implementation explicitly records that payments are running in test mode.

---

# Checkout Architecture

The checkout flow is:

Customer  
↓  
Shopping Bag  
↓  
Login / Authentication  
↓  
Shipping Information  
↓  
Express Checkout Route  
↓  
Validate Customer  
↓  
Load Products from MongoDB  
↓  
Validate Stock & Database Prices  
↓  
Calculate Subtotal + Shipping + Total  
↓  
MIRA_TEST_PAY  
↓  
Record Test Payment Status  
↓  
Update Inventory  
↓  
Save MongoDB Order  
↓  
Order Confirmation  
↓  
Customer My Orders

---

# Security

MIRA includes the following security-focused design choices:

- Real secrets are stored in `.env`
- `.env` is excluded from Git
- `.env.example` contains placeholders only
- Passwords are hashed using bcryptjs
- Authentication uses JSON Web Tokens
- Authentication tokens are stored in HTTP-only cookies
- Admin routes require server-side administrator authorization
- Customer orders are queried using the authenticated user's ID
- Product prices are validated from MongoDB during checkout
- Stock is validated on the server
- Real payment processing is disabled
- Test payment status is clearly identified
- User input is validated and normalized on the backend

---

# Environment Variables

Create a `.env` file in the root directory.

Required variables:

`MONGODB_URI=your_mongodb_connection_string_here`

`JWT_SECRET=your_long_random_jwt_secret_here`

`ADMIN_EMAIL=your_admin_email_here`

Never commit the real `.env` file to GitHub.

`ADMIN_EMAIL` identifies the email address that receives the administrator role when the account is registered.

---

# Project Structure

uneeq-ecommerce/

- `public/`
  - `index.html`
  - `style.css`
  - `script.js`
- `.env.example`
- `.gitignore`
- `package.json`
- `package-lock.json`
- `README.md`
- `server.js`

---

# Run Locally

## 1. Clone the repository

`git clone https://github.com/janatantyyy-ux/uneeq-ecommerce.git`

## 2. Enter the project

`cd uneeq-ecommerce`

## 3. Install dependencies

`npm install`

## 4. Configure environment variables

Create a `.env` file using `.env.example` as the template.

## 5. Start MIRA

`npm start`

or:

`node server.js`

## 6. Open the application

`http://localhost:3000`

---

# Testing

The application should be tested with both an administrator account and a separate normal customer account.

## Administrator

Confirm the administrator can:

- Browse and shop
- Place test orders
- View personal orders
- Access the Admin dashboard
- Add products
- Edit products
- Manage inventory
- View customer orders
- Update order statuses

## Customer

Confirm a normal customer can:

- Browse products
- Search and filter
- Sort products
- Add products to the bag
- Complete sandbox checkout
- View personal orders

A normal customer must not have access to administrator functionality.

---

# Internship Requirement Coverage

## Product Search / Filters

Implemented with:

- Search
- Category filters
- Price filters
- Sorting
- Pagination

## Cart / Checkout Flow

Implemented with:

- Shopping bag
- Quantity management
- Stock-aware cart values
- Shipping calculation
- Checkout form
- Order confirmation

## Payment Sandbox / Mock Integration

Implemented with:

- `MIRA_TEST_PAY`
- Test-mode notice
- Test payment references
- Stored payment status
- No real-money processing

## Order & Admin Product Management

Implemented with:

- Customer order history
- Order details
- Admin product CRUD
- Inventory management
- Admin order management
- Fulfillment status updates

## Webhook / Payment Status Explanation

Implemented with:

- Stored mock payment events
- Payment-flow documentation
- Production webhook explanation
- Admin Payment Flow section

---

# Deliverables

The project includes:

- Public source-code repository
- Full-stack e-commerce application
- Architecture notes
- Database schema documentation
- Payment-status documentation

The live demo URL and demo video will be added after deployment and recording.

---

# Repository

https://github.com/janatantyyy-ux/uneeq-ecommerce

---

# Author

**Jana Hani**

Business Informatics Undergraduate  
German International University