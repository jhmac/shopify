import express from 'express';
import { createGraphQLClient, executeGraphQL, QUERIES } from '../utils/shopify.js';

const router = express.Router();

// Get all customers
router.get('/', async (req, res) => {
  try {
    const { limit = 10, after, search } = req.query;
    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    const data = await executeGraphQL(client, QUERIES.GET_CUSTOMERS, {
      first: parseInt(limit),
      after: after || null,
      query: search || null,
    });

    const customers = data.data.customers.edges.map(edge => ({
      id: edge.node.id,
      firstName: edge.node.firstName,
      lastName: edge.node.lastName,
      email: edge.node.email,
      phone: edge.node.phone,
      createdAt: edge.node.createdAt,
      ordersCount: edge.node.ordersCount,
      totalSpent: edge.node.totalSpent,
      cursor: edge.cursor,
    }));

    res.json({
      customers,
      pageInfo: data.data.customers.pageInfo,
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
