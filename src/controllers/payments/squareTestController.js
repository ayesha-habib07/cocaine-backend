/**
 * Test Square backend connectivity
 * @route GET /api/payments/square/test-connectivity
 * @access Private (Admin)
 */
const testSquareConnectivity = async (req, res) => {
  try {
    console.log('🧪 Testing Square backend connectivity...');
    
    // Simple connectivity test without external module
    const accessToken = process.env.SQUARE_ACCESS_TOKEN;
    const environment = process.env.SQUARE_ENVIRONMENT || 'sandbox';
    const locationId = process.env.SQUARE_LOCATION_ID;
    
    const apiBaseUrl = environment === 'production' 
      ? 'https://connect.squareup.com' 
      : 'https://connect.squareupsandbox.com';
    
    const results = [];
    
    // Test 1: Check environment variables
    if (!accessToken) {
      results.push({
        test: 'Access Token',
        success: false,
        error: 'SQUARE_ACCESS_TOKEN is missing from environment variables'
      });
    } else {
      results.push({
        test: 'Access Token',
        success: true,
        error: null,
        details: `Token starts with: ${accessToken.substring(0, 10)}...`
      });
    }
    
    if (!locationId) {
      results.push({
        test: 'Location ID',
        success: false,
        error: 'SQUARE_LOCATION_ID is missing from environment variables'
      });
    } else {
      results.push({
        test: 'Location ID',
        success: true,
        error: null,
        details: `Location ID: ${locationId.substring(0, 8)}...`
      });
    }
    
    // Test 2: Test API connectivity
    if (accessToken) {
      try {
        const locationsUrl = `${apiBaseUrl}/v2/locations`;
        const response = await fetch(locationsUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Square-Version': '2023-09-25',
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          const locations = data.locations || [];
          
          results.push({
            test: 'Locations API',
            success: true,
            error: null,
            details: `Found ${locations.length} locations`
          });
          
          // Check if the configured location ID exists
          const locationExists = locations.some(loc => loc.id === locationId);
          results.push({
            test: 'Location ID Validation',
            success: locationExists,
            error: locationExists ? null : `Location ID ${locationId} not found in your Square account`,
            details: locationExists ? 'Location ID is valid' : `Available locations: ${locations.map(l => l.id).join(', ')}`
          });
          
        } else {
          results.push({
            test: 'Locations API',
            success: false,
            error: `HTTP ${response.status}: ${response.statusText}`,
            details: await response.text()
          });
        }
        
      } catch (error) {
        results.push({
          test: 'Locations API',
          success: false,
          error: error.message,
          details: 'Network or configuration error'
        });
      }
    }
    
    const hasErrors = results.some(result => !result.success);
    
    res.json({
      success: !hasErrors,
      message: hasErrors ? 'Square connectivity issues detected' : 'Square connectivity is working properly',
      tests: results,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Square connectivity test error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to test Square connectivity',
      error: error.message
    });
  }
};

module.exports = {
  testSquareConnectivity
};
