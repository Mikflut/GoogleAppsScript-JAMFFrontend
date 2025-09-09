
function getBearerToken() {
  console.log("FUNCTION: getAccessToken")
  const scriptProperties = PropertiesService.getScriptProperties();
  const clientId = scriptProperties.getProperty("API_CLIENT_ID");
  const clientSecret = scriptProperties.getProperty("API_CLIENT_SECRET");
  const url = scriptProperties.getProperty("JAMF_PRO_URL");
  try {
    const options = {
      method: 'post',
      contentType: 'application/x-www-form-urlencoded',
      payload: `client_id=${encodeURIComponent(clientId)}&grant_type=client_credentials&client_secret=${encodeURIComponent(clientSecret)}`,
      muteHttpExceptions: true // Enables error response handling
    };

    const response = UrlFetchApp.fetch(`${url}/api/oauth/token`, options);
    //console.log(response);
    //console.log(response.getResponseCode());

    // Check the response code
    if (response.getResponseCode() != 200) {
      console.log('Error: [' + response.getResponseCode() +'] '+response.getContentText());
      throw new Error(`${ERROR_AUTH}${response.getResponseCode()}`);
    }
    const data = JSON.parse(response.getContentText());
    bearerToken = data;
    bearerToken.expires = (Math.floor(Date.now() / 1000)) + bearerToken.expires_in -1;
    //const accessToken = data.access_token;  // Extract the token from the response
    //const tokenExpiresIn = data.expires_in;
    //const currentEpoch = Math.floor(Date.now() / 1000);
    //const tokenExpirationEpoch = currentEpoch + tokenExpiresIn - 1;

    console.log("Access Token:", bearerToken.access_token);
    console.log("Expires in (seconds):", bearerToken.expires_in);
    console.log("Token Expires Epoch:", bearerToken.expires);
    return bearerToken.access_token
    //return { bearerToken, tokenExpiresIn, tokenExpirationEpoch };

  } catch (error) {
      console.error('Error fetching access token:', error);
  }
}

function checkTokenExpiration() {
  console.log("FUNCTION: checkTokenExpiration")
  const nowEpochUTC = Math.floor(Date.now() / 1000);
  // Compare current time with Bearer token expiraiton time
  if ((bearerToken.expires-15) > nowEpochUTC) {
    console.log(`${VALID_TOKEN}${bearerToken.expires}`);
  } else {
    console.log(NO_VALID_TOKEN);
    // Get a new token if no valid token available
    getBearerToken();
  }
}

function invalidateBearerToken() {
  console.log("FUNCTION: invalidateAccessToken")
  const API_URL = `${JAMF_PRO_URL}/api/v1/auth/invalidate-token`;

  // Set HTTP request options (Authorization header is set to the currently valid Bearer token)
  const requestOptions = setRequestOptions('POST', undefined);

  // Send the HTTP request to invalidate the Bearer token
  const response = UrlFetchApp.fetch(API_URL, requestOptions);
  const responseCode = response.getResponseCode();

  if (responseCode === 204) {
    Logger.log(INVALIDATE_TOKEN);
    accessToken = {};
  } else if (responseCode === 401) {
    Logger.log(INVALID_TOKEN);
    accessToken = {};
  } else {
    throw new Error(`${ERROR_TOKEN}${responseCode}`);
  }
}