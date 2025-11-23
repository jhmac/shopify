import express from 'express';
import { shopify } from '../utils/shopify.js';

const router = express.Router();

// For development/testing - use provided access token
router.post('/connect', async (req, res) => {
  try {
    const { shopName, accessToken } = req.body;

    if (!shopName || !accessToken) {
      return res.status(400).json({ error: 'Shop name and access token are required' });
    }

    // Store credentials in session
    req.session.shopName = shopName;
    req.session.shopifyAccessToken = accessToken;

    res.json({
      success: true,
      shop: shopName,
      message: 'Successfully connected to Shopify store'
    });
  } catch (error) {
    console.error('Connection error:', error);
    res.status(500).json({ error: error.message });
  }
});

// OAuth flow - Begin authorization
router.get('/begin', async (req, res) => {
  try {
    const { shop } = req.query;

    if (!shop) {
      return res.status(400).json({ error: 'Shop parameter is required' });
    }

    const authRoute = await shopify.auth.begin({
      shop,
      callbackPath: '/api/auth/callback',
      isOnline: false,
    });

    res.redirect(authRoute);
  } catch (error) {
    console.error('OAuth begin error:', error);
    res.status(500).json({ error: error.message });
  }
});

// OAuth callback
router.get('/callback', async (req, res) => {
  try {
    const callback = await shopify.auth.callback({
      rawRequest: req,
      rawResponse: res,
    });

    req.session.shopName = callback.session.shop;
    req.session.shopifyAccessToken = callback.session.accessToken;

    // Redirect to frontend dashboard
    res.redirect('http://localhost:5173/dashboard');
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Check authentication status
router.get('/status', (req, res) => {
  res.json({
    authenticated: !!req.session?.shopifyAccessToken,
    shop: req.session?.shopName || null
  });
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.json({ success: true });
  });
});

export default router;
