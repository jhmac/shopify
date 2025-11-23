import express from 'express';
import { createGraphQLClient, executeGraphQL, QUERIES } from '../utils/shopify.js';

const router = express.Router();

// Get all orders
router.get('/', async (req, res) => {
  try {
    const { limit = 10, after } = req.query;
    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    const data = await executeGraphQL(client, QUERIES.GET_ORDERS, {
      first: parseInt(limit),
      after: after || null,
    });

    const orders = data.data.orders.edges.map(edge => ({
      id: edge.node.id,
      name: edge.node.name,
      createdAt: edge.node.createdAt,
      total: edge.node.totalPriceSet.shopMoney.amount,
      currency: edge.node.totalPriceSet.shopMoney.currencyCode,
      financialStatus: edge.node.displayFinancialStatus,
      fulfillmentStatus: edge.node.displayFulfillmentStatus,
      customer: edge.node.customer ? {
        id: edge.node.customer.id,
        name: `${edge.node.customer.firstName || ''} ${edge.node.customer.lastName || ''}`.trim(),
        email: edge.node.customer.email,
      } : null,
      itemCount: edge.node.lineItems.edges.reduce((sum, item) => sum + item.node.quantity, 0),
      cursor: edge.cursor,
    }));

    res.json({
      orders,
      pageInfo: data.data.orders.pageInfo,
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single order
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    // Ensure ID is in proper format
    const orderId = id.startsWith('gid://') ? id : `gid://shopify/Order/${id}`;

    const data = await executeGraphQL(client, QUERIES.GET_ORDER, { id: orderId });

    if (!data.data.order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = {
      id: data.data.order.id,
      name: data.data.order.name,
      createdAt: data.data.order.createdAt,
      total: data.data.order.totalPriceSet.shopMoney.amount,
      currency: data.data.order.totalPriceSet.shopMoney.currencyCode,
      financialStatus: data.data.order.displayFinancialStatus,
      fulfillmentStatus: data.data.order.displayFulfillmentStatus,
      customer: data.data.order.customer ? {
        id: data.data.order.customer.id,
        name: `${data.data.order.customer.firstName || ''} ${data.data.order.customer.lastName || ''}`.trim(),
        email: data.data.order.customer.email,
      } : null,
      shippingAddress: data.data.order.shippingAddress,
      lineItems: data.data.order.lineItems.edges.map(item => ({
        id: item.node.id,
        title: item.node.title,
        quantity: item.node.quantity,
        price: item.node.variant?.price || '0.00',
      })),
    };

    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
