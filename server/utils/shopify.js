import { shopifyApi, LATEST_API_VERSION } from '@shopify/shopify-api';
import '@shopify/shopify-api/adapters/node';

// Initialize Shopify API
export const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: process.env.SHOPIFY_SCOPES?.split(',') || ['read_products', 'write_products', 'read_orders', 'read_customers'],
  hostName: 'localhost:3000',
  apiVersion: LATEST_API_VERSION,
  isEmbeddedApp: false,
});

// Create a GraphQL client for a session
export const createGraphQLClient = (shop, accessToken) => {
  const session = {
    shop,
    accessToken,
    state: 'active',
    isOnline: false,
  };

  return new shopify.clients.Graphql({ session });
};

// Rate limiting helper
const rateLimitDelay = (retryAfter) => {
  return new Promise(resolve => setTimeout(resolve, (retryAfter || 1) * 1000));
};

// Execute GraphQL query with rate limit handling
export const executeGraphQL = async (client, query, variables = {}, retries = 3) => {
  try {
    const response = await client.query({
      data: {
        query,
        variables,
      },
    });

    return response.body;
  } catch (error) {
    // Handle rate limiting
    if (error.response?.code === 429 && retries > 0) {
      const retryAfter = error.response.headers?.['retry-after'] || 2;
      console.log(`Rate limited. Retrying after ${retryAfter} seconds...`);
      await rateLimitDelay(retryAfter);
      return executeGraphQL(client, query, variables, retries - 1);
    }

    // Handle throttled status
    if (error.response?.body?.extensions?.cost?.throttleStatus?.currentlyAvailable === 0 && retries > 0) {
      const restoreRate = error.response.body.extensions.cost.throttleStatus.restoreRate || 50;
      const waitTime = Math.ceil(1000 / restoreRate);
      console.log(`Throttled. Waiting ${waitTime}ms before retry...`);
      await rateLimitDelay(waitTime / 1000);
      return executeGraphQL(client, query, variables, retries - 1);
    }

    throw error;
  }
};

// GraphQL query templates
export const QUERIES = {
  GET_PRODUCTS: `
    query getProducts($first: Int!, $after: String) {
      products(first: $first, after: $after) {
        edges {
          node {
            id
            title
            description
            status
            createdAt
            updatedAt
            variants(first: 10) {
              edges {
                node {
                  id
                  price
                  inventoryQuantity
                  sku
                }
              }
            }
            images(first: 1) {
              edges {
                node {
                  url
                  altText
                }
              }
            }
          }
          cursor
        }
        pageInfo {
          hasNextPage
          hasPreviousPage
        }
      }
    }
  `,

  GET_PRODUCT: `
    query getProduct($id: ID!) {
      product(id: $id) {
        id
        title
        description
        status
        createdAt
        updatedAt
        variants(first: 10) {
          edges {
            node {
              id
              price
              inventoryQuantity
              sku
            }
          }
        }
        images(first: 5) {
          edges {
            node {
              url
              altText
            }
          }
        }
      }
    }
  `,

  GET_ORDERS: `
    query getOrders($first: Int!, $after: String) {
      orders(first: $first, after: $after) {
        edges {
          node {
            id
            name
            createdAt
            totalPriceSet {
              shopMoney {
                amount
                currencyCode
              }
            }
            displayFinancialStatus
            displayFulfillmentStatus
            customer {
              id
              firstName
              lastName
              email
            }
            lineItems(first: 10) {
              edges {
                node {
                  id
                  title
                  quantity
                  variant {
                    id
                    price
                  }
                }
              }
            }
          }
          cursor
        }
        pageInfo {
          hasNextPage
        }
      }
    }
  `,

  GET_ORDER: `
    query getOrder($id: ID!) {
      order(id: $id) {
        id
        name
        createdAt
        totalPriceSet {
          shopMoney {
            amount
            currencyCode
          }
        }
        displayFinancialStatus
        displayFulfillmentStatus
        customer {
          id
          firstName
          lastName
          email
        }
        shippingAddress {
          address1
          city
          province
          country
          zip
        }
        lineItems(first: 50) {
          edges {
            node {
              id
              title
              quantity
              variant {
                id
                price
              }
            }
          }
        }
      }
    }
  `,

  GET_CUSTOMERS: `
    query getCustomers($first: Int!, $after: String, $query: String) {
      customers(first: $first, after: $after, query: $query) {
        edges {
          node {
            id
            firstName
            lastName
            email
            phone
            createdAt
            ordersCount
            totalSpent
          }
          cursor
        }
        pageInfo {
          hasNextPage
        }
      }
    }
  `,
};

export const MUTATIONS = {
  CREATE_PRODUCT: `
    mutation createProduct($input: ProductInput!) {
      productCreate(input: $input) {
        product {
          id
          title
          description
          status
        }
        userErrors {
          field
          message
        }
      }
    }
  `,

  UPDATE_PRODUCT: `
    mutation updateProduct($input: ProductInput!) {
      productUpdate(input: $input) {
        product {
          id
          title
          description
          status
        }
        userErrors {
          field
          message
        }
      }
    }
  `,

  DELETE_PRODUCT: `
    mutation deleteProduct($input: ProductDeleteInput!) {
      productDelete(input: $input) {
        deletedProductId
        userErrors {
          field
          message
        }
      }
    }
  `,
};
