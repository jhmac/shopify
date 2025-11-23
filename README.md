# Shopify GraphQL CRUD Application

A fullstack CRUD application that connects to Shopify's GraphQL Admin API for managing products, orders, and customers. Built with Node.js, Express, React, and the Shopify Admin API.

## Features

- **Shopify OAuth 2.0 Authentication** - Secure connection to your Shopify store
- **Product Management** - Full CRUD operations for products with inventory tracking
- **Order Viewing** - Display customer orders with detailed information
- **Customer Management** - Browse and search your customer database
- **GraphQL Admin API Integration** - Using `@shopify/shopify-api` library
- **Rate Limit Management** - Automatic retry logic for API rate limits
- **Responsive UI** - Clean, professional dashboard design
- **Error Handling** - Comprehensive error handling throughout the application

## Tech Stack

### Backend
- Node.js & Express
- @shopify/shopify-api
- express-session for session management
- GraphQL for Shopify API communication

### Frontend
- React 18
- React Router for navigation
- Vite for fast development
- CSS3 for styling

## Prerequisites

Before you begin, ensure you have:

- Node.js (v18 or higher)
- npm or yarn
- A Shopify store (development or production)
- Shopify Admin API access token

## Getting Your Shopify API Credentials

### Method 1: Custom App (Recommended for Development)

1. Log in to your Shopify admin panel
2. Go to **Settings > Apps and sales channels**
3. Click **Develop apps** (you may need to enable custom app development)
4. Click **Create an app**
5. Give your app a name (e.g., "CRUD Admin App")
6. Click **Configure Admin API scopes** and select:
   - `read_products`
   - `write_products`
   - `read_orders`
   - `read_customers`
7. Click **Save**
8. Click **Install app**
9. Copy the **Admin API access token** (starts with `shpat_`)

### Method 2: Public App (For Production)

Follow Shopify's [App Development Guide](https://shopify.dev/docs/apps/getting-started) to create a public app with OAuth flow.

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd shopify
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Configure environment variables**

   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Shopify credentials:
   ```env
   # Shopify App Credentials
   SHOPIFY_API_KEY=your_api_key_here
   SHOPIFY_API_SECRET=your_api_secret_here
   SHOPIFY_SHOP_NAME=your-store-name.myshopify.com
   SHOPIFY_ACCESS_TOKEN=shpat_xxxxxxxxxxxxx

   # Application Settings
   PORT=3000
   SESSION_SECRET=your_random_session_secret_here
   NODE_ENV=development

   # Scopes required for the app
   SHOPIFY_SCOPES=read_products,write_products,read_orders,read_customers
   ```

   **Important Notes:**
   - Replace `your-store-name` with your actual Shopify store name
   - The access token should start with `shpat_`
   - Generate a strong random string for `SESSION_SECRET`

## Running the Application

### Development Mode

Run both backend and frontend concurrently:

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3000`
- Frontend development server on `http://localhost:5173`

### Production Mode

1. **Build the frontend**
   ```bash
   npm run build
   ```

2. **Start the server**
   ```bash
   NODE_ENV=production npm start
   ```

The application will be available at `http://localhost:3000`

## Usage

### 1. Login

- Open your browser and navigate to `http://localhost:5173` (development) or `http://localhost:3000` (production)
- Enter your Shopify store name (e.g., `your-store.myshopify.com`)
- Enter your Admin API access token
- Click **Connect**

### 2. Dashboard

After successful login, you'll see the dashboard with quick access to:
- Products
- Orders
- Customers

### 3. Product Management

**View Products:**
- Navigate to the Products page to see all your products
- Products display with image, title, price, inventory, and status

**Add a Product:**
- Click **Add Product**
- Fill in the product details:
  - Title (required)
  - Description
  - Price (required)
  - Inventory
  - Status (Active, Draft, or Archived)
- Click **Save Product**

**Edit a Product:**
- Click **Edit** next to any product
- Modify the details
- Click **Save Product**

**Delete a Product:**
- Click **Delete** next to any product
- Confirm the deletion

### 4. Order Management

- Navigate to the Orders page to view all orders
- Click **View Details** on any order to see:
  - Customer information
  - Shipping address
  - Order items and quantities
  - Payment status
  - Fulfillment status
  - Total amount

### 5. Customer Management

- Navigate to the Customers page to browse customers
- Use the search bar to find customers by name, email, or phone
- View customer details including:
  - Name and contact information
  - Total orders
  - Total spent
  - Account creation date

## API Endpoints

### Authentication
- `POST /api/auth/connect` - Connect with store credentials
- `GET /api/auth/status` - Check authentication status
- `POST /api/auth/logout` - Logout

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Orders
- `GET /api/orders` - List all orders
- `GET /api/orders/:id` - Get order details

### Customers
- `GET /api/customers` - List customers
- `GET /api/customers?search=query` - Search customers

## Project Structure

```
shopify/
├── server/
│   ├── index.js              # Express server setup
│   ├── middleware/
│   │   └── auth.js           # Authentication middleware
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── products.js       # Product CRUD routes
│   │   ├── orders.js         # Order routes
│   │   └── customers.js      # Customer routes
│   └── utils/
│       └── shopify.js        # Shopify GraphQL client & queries
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── ProductModal.jsx
│   │   │   └── OrderDetailsModal.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Orders.jsx
│   │   │   └── Customers.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── vite.config.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Features in Detail

### Rate Limiting

The application automatically handles Shopify API rate limits with:
- Exponential backoff retry logic
- Throttle status monitoring
- Configurable retry attempts (default: 3)

### Error Handling

Comprehensive error handling includes:
- GraphQL query errors
- Network errors
- Authentication failures
- API rate limit errors
- User-friendly error messages in the UI

### Session Management

- Secure session storage with express-session
- HTTP-only cookies
- Session expiration (24 hours)
- Automatic session cleanup

## Security Considerations

1. **Never commit `.env` file** - Contains sensitive credentials
2. **Use strong SESSION_SECRET** - Generate a random 32+ character string
3. **HTTPS in Production** - Always use HTTPS in production
4. **Scope Limitation** - Only request necessary API scopes
5. **Token Storage** - Access tokens stored in server-side sessions only

## Troubleshooting

### "Not authenticated" error
- Ensure your access token is valid
- Check that your store name is correct
- Verify the token has necessary scopes

### Products not creating
- Ensure your access token has `write_products` scope
- Check if the location ID in products route exists
- Verify all required fields are provided

### Rate limit errors
- The application will automatically retry
- Reduce the number of concurrent requests if persistent
- Check your API rate limit quota in Shopify admin

### CORS errors in development
- Ensure backend is running on port 3000
- Ensure frontend is running on port 5173
- Check CORS configuration in server/index.js

## Development

### Adding New Features

1. **Backend**: Add routes in `server/routes/`
2. **GraphQL Queries**: Add to `server/utils/shopify.js`
3. **Frontend Pages**: Create in `client/src/pages/`
4. **Components**: Add to `client/src/components/`

### Testing

To test with a development store:
1. Create a Shopify Partner account
2. Create a development store
3. Install your custom app
4. Use the development store credentials

## License

MIT

## Support

For issues and questions:
1. Check Shopify's [Admin API documentation](https://shopify.dev/docs/api/admin-graphql)
2. Review the [Shopify API library docs](https://github.com/Shopify/shopify-api-js)
3. Check the troubleshooting section above

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
