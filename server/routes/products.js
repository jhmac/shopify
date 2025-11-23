import express from 'express';
import { createGraphQLClient, executeGraphQL, QUERIES, MUTATIONS } from '../utils/shopify.js';

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    const { limit = 10, after } = req.query;
    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    const data = await executeGraphQL(client, QUERIES.GET_PRODUCTS, {
      first: parseInt(limit),
      after: after || null,
    });

    const products = data.data.products.edges.map(edge => ({
      id: edge.node.id,
      title: edge.node.title,
      description: edge.node.description,
      status: edge.node.status,
      createdAt: edge.node.createdAt,
      updatedAt: edge.node.updatedAt,
      price: edge.node.variants.edges[0]?.node.price || '0.00',
      inventory: edge.node.variants.edges[0]?.node.inventoryQuantity || 0,
      sku: edge.node.variants.edges[0]?.node.sku || '',
      image: edge.node.images.edges[0]?.node.url || null,
      cursor: edge.cursor,
    }));

    res.json({
      products,
      pageInfo: data.data.products.pageInfo,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    // Ensure ID is in proper format
    const productId = id.startsWith('gid://') ? id : `gid://shopify/Product/${id}`;

    const data = await executeGraphQL(client, QUERIES.GET_PRODUCT, { id: productId });

    if (!data.data.product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = {
      id: data.data.product.id,
      title: data.data.product.title,
      description: data.data.product.description,
      status: data.data.product.status,
      createdAt: data.data.product.createdAt,
      updatedAt: data.data.product.updatedAt,
      variants: data.data.product.variants.edges.map(v => ({
        id: v.node.id,
        price: v.node.price,
        inventory: v.node.inventoryQuantity,
        sku: v.node.sku,
      })),
      images: data.data.product.images.edges.map(img => ({
        url: img.node.url,
        altText: img.node.altText,
      })),
    };

    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create product
router.post('/', async (req, res) => {
  try {
    const { title, description, price, inventory, status = 'ACTIVE' } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Product title is required' });
    }

    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    const input = {
      title,
      description: description || '',
      status,
      variants: [
        {
          price: price?.toString() || '0.00',
          inventoryQuantities: {
            availableQuantity: parseInt(inventory) || 0,
            locationId: 'gid://shopify/Location/1', // You may need to fetch the actual location ID
          },
        },
      ],
    };

    const data = await executeGraphQL(client, MUTATIONS.CREATE_PRODUCT, { input });

    if (data.data.productCreate.userErrors.length > 0) {
      return res.status(400).json({
        error: 'Failed to create product',
        details: data.data.productCreate.userErrors,
      });
    }

    res.status(201).json({
      success: true,
      product: data.data.productCreate.product,
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update product
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    // Ensure ID is in proper format
    const productId = id.startsWith('gid://') ? id : `gid://shopify/Product/${id}`;

    const input = {
      id: productId,
    };

    if (title !== undefined) input.title = title;
    if (description !== undefined) input.description = description;
    if (status !== undefined) input.status = status;

    const data = await executeGraphQL(client, MUTATIONS.UPDATE_PRODUCT, { input });

    if (data.data.productUpdate.userErrors.length > 0) {
      return res.status(400).json({
        error: 'Failed to update product',
        details: data.data.productUpdate.userErrors,
      });
    }

    res.json({
      success: true,
      product: data.data.productUpdate.product,
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const client = createGraphQLClient(req.session.shopName, req.session.shopifyAccessToken);

    // Ensure ID is in proper format
    const productId = id.startsWith('gid://') ? id : `gid://shopify/Product/${id}`;

    const data = await executeGraphQL(client, MUTATIONS.DELETE_PRODUCT, {
      input: { id: productId },
    });

    if (data.data.productDelete.userErrors.length > 0) {
      return res.status(400).json({
        error: 'Failed to delete product',
        details: data.data.productDelete.userErrors,
      });
    }

    res.json({
      success: true,
      deletedProductId: data.data.productDelete.deletedProductId,
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
