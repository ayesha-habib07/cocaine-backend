const square = require('square');

// Square configuration
const squareConfig = {
  applicationId: process.env.SQUARE_APPLICATION_ID,
  accessToken: process.env.SQUARE_ACCESS_TOKEN,
  environment: process.env.SQUARE_ENVIRONMENT === 'production' ? square.SquareEnvironment.Production : square.SquareEnvironment.Sandbox,
  webhookSignatureKey: process.env.SQUARE_WEBHOOK_SIGNATURE_KEY,
  locationId: process.env.SQUARE_LOCATION_ID
};

// Initialize Square client
const squareClient = new square.SquareClient(squareConfig);

// Get specific API instances
const paymentsApi = squareClient.payments;
const ordersApi = squareClient.orders;
const customersApi = squareClient.customers;
const webhooksApi = squareClient.webhooks;

module.exports = {
  squareClient,
  paymentsApi,
  ordersApi,
  customersApi,
  webhooksApi,
  squareConfig
};
