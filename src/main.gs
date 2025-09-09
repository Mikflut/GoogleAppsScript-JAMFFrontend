let bearerToken = {};
let userPermissions = {};

//If you need to simulate a user during development, comment out the production activeUser, and set it manually
let activeUser = {username: Session.getActiveUser().getEmail()};
//let activeUser = {username: "user1@domain.net"};
//let activeUser = {username: "user2@domain.net"};
//let activeUser = {username: "user3@domain.net"};

console.log("Username is: " + activeUser.username)

// Gets a cache that is specific to the current user of the script
var cache = CacheService.getUserCache();

// A list of groups that mobile devices admins can add and remove devices from.
// Includes the Group ID and the Group Nmae
const mobileDeviceGroupNameMap = {
'415': 'Wireless - Exclude From Wireless'//,
//'416': 'API Test Group'
}



//Runs when someone loads the webpage
function doGet() {
  //return HtmlService.createHtmlOutputFromFile('index.html');
  //refreshPermissions();
  checkForPermissions();

  if (userPermissions.accessView) {
    //Here's how to do it with a Template:
    var t = HtmlService.createTemplateFromFile("index.html");
    //return t.evaluate().append(" You were granted access.<br />Your email is "+activeUser.username);
    return t.evaluate().setTitle("AppleDeviceStatus").setFaviconUrl("https://www.domain.net/favicon.ico");

    //Here's how to do it with a basic output file
    //return HtmlService.createHtmlOutputFromFile('index.html');

    //Here's how to do it and set a title! (THIS DOES NOT WORK - IT DOES NOT ALLOW FOR INCLUDES)
    //var output = HtmlService.createHtmlOutputFromFile('index.html');
    //output.setTitle("AppleDeviceStatus");
    //output.append("<p>You were granted access.<br />Your email is "+activeUser.username+"</p>");
    //return output;
    
  } else {
    var t = HtmlService.createTemplateFromFile("accessDenied.html");
    return t.evaluate().append(" You were denied access.<br />"+activeUser.username+" is not allowed access");
  }
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename)
      .getContent();
}

function includeAccessHeader() {

  returnScript = "";
  if (userPermissions.accessGlobal) {
    returnScript += 'let accessGlobal = true;'
  } else {
    returnScript += 'let accessGlobal = false;'
  }
  if (userPermissions.accessEC) {
    returnScript += 'let accessEC = true;  const JAMF_PRO_URL = "'+JAMF_PRO_URL+'";'
  } else {
    returnScript += 'let accessEC = false;'
  }
  if (userPermissions.accessFS) {
    returnScript += 'let accessFS = true;'
  } else {
    returnScript += 'let accessFS = false;'
  }
  if (userPermissions.accessSite.length > 0) {
    returnScript += 'let accessSite = true;'
    returnScript += 'let accessSiteValues = "' + userPermissions.accessSite.join(",") + '";'
  } else {
    returnScript += 'let accessSite = false;'
  }

  //Copy the Groups that we should display to the users to the include header
  returnScript += `let mobileDeviceGroupNameMap = ${JSON.stringify(mobileDeviceGroupNameMap)};`;

  //Pre-set some defaults for Michael to save some clicks
  const developerUsernames = ['user1@fcpsschools.net', 'user1-admin@fcpsschools.net'];
  if (developerUsernames.includes(activeUser.username)) {
    returnScript += 'let developerDefaults = true;'
  } else {
    returnScript += 'let developerDefaults = false;'
  }

  returnScript += 'let activeUser = "' + userPermissions.username + '";'
  return "<script>"+returnScript+"</script>";

}

//Main testing function
//This is useful to run directly in Google Apps Script to test fuctions.  It is not used in production
function codeTesting() {
  console.log("FUNCTION: codeTesting")
  //refreshPermissions();
  //checkForPermissions();
  getBearerToken();
  //checkTokenExpiration();
  //var result = apiCheckMobileDeviceStatus("XXXXXXXXX"); console.log(result); //User Admin iPad
  //var result = apiCheckComputerStatus("XXXXXXXXX"); console.log(result); //User Admin Macbook
  //console.log(cache.getAll(['computer772serialNumber', 'computer772name', 'computer772assetTag', 'computer772managementId']));
  //var result = getLAPSPassword("xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxxx"); console.log(result); //User 1 Admin Macbook

  //var result = apiCheckMobileDeviceStatus("XXXXXXXXX"); //iPad w/ Software Update Pending
  //var result = apiCheckComputerStatus("XXXXXXXXX"); //MacBook w/ Software Update Pending
  //var result = apiGetFileVaultKey('772'); console.log(result); //User Admin Macbook
  //var result = apiGetLAPSPassword('772'); console.log(result); //User Admin Macbook
  //var result = apiSoftwareUpdate('772','COMPUTER','DOWNLOAD_INSTALL_RESTART'); console.log(result); //User Admin Macbook
  //var result = softwareUpdate('772','COMPUTER','DOWNLOAD_INSTALL_RESTART'); console.log(result); //User Admin Macbook


  //var result = apiCheckComputerStatus("User"); //User Admin Macbook
  //var result = apiGetLAPSPassword('685'); console.log(result); //User Admin Macbook

  //var result = apiCheckComputerStatus("0123456789"); console.log(result); //User Admin Macbook

  //var result = apiCheckMobileDeviceStatus('XXXXXXXXX'); console.log(result); 
  //var result = getMobileDeviceDetails("22416"); console.log(result); //User Admin iPad
  //var result = apiUpdateMobileDeviceGroup('22416', '415', 'true'); console.log(result);
  //var result = getMobileDeviceGroups('22416'); console.log(result);
  //var result = updateMobileDeviceGroup('22416', '415', 'false'); console.log(result);
  //var result = getMobileDeviceDetails("20543"); console.log(result); //iPad without ASSET Site
  //var result = getComputerDetails("772"); console.log(result); //User Admin MacBook
  //var result = getComputerDetails("772"); console.log(result); //User Admin MacBook

  //var result = apiCheckMobileDeviceStatus("QMWVFXXXXXXXXXNPPGL"); console.log(result); //User Test iPAd 10th Gen
  //console.log(cache.getAll(['mobileDevice772serialNumber', 'mobileDevice772name', 'mobileDevice772assetTag']));
  //var result = apiClearPasscode('22417'); console.log(result); //User Test iPad 10th Gen
  //var result = sendCommandMobileDevice('22417', 'ClearPasscode'); console.log(result); //User Test iPad 10th Gen

  //var result = getMobileDeviceIDJSON("XXXXXXXXX"); //User Admin iPad
  //var result = getComputerIDJSON("XXXXXXXXX"); //User Admin Macbook
  //var result = getMultipleMobileDevicesJSON("Site_1");
  //var result = getMultipleComputersJSON("Site_1");

  //var result = getMobileDeviceIDJSON("0123456789"); //VALID AssetID
  //var result = getMobileDeviceIDJSON("0123456789"); //INVALID AssetID
  //var result = redeployJAMF('772'); console.log(result);

  //ROOM = Site 1, ASSETSITE = Site 1
  //getMobileDeviceDetails(179); checkActionPermissions("mobileDevice", 179, "Clear Passcode", false); ///Check your case!!!! mobileDevice must have the uppercase D!

  //ROOM = Site 1, ASSETSITE = Site 1
  //getMobileDeviceDetails(20618); checkActionPermissions("mobileDevice", 20618, "Clear Passcode", false); ///Check your case!!!! mobileDevice must have the uppercase D!

  //ROOM = Site 2, ASSETSITE = Site 2
  //getMobileDeviceDetails(21010); checkActionPermissions("mobileDevice", 21010, "Clear Passcode", false); ///Check your case!!!! mobileDevice must have the uppercase D!

  //console.log(includeAccessHeader());

  //var result = retrieveLogs("XXXXXXXXXXX"); console.log(result);

  invalidateBearerToken();
}


function apiCheckMobileDeviceStatus(strInput) {
  writeLog('Requested Single Mobile Device: '+strInput, SEVERITY.DEBUG);
  refreshPermissions();
  toReturn = {};
  //console.log('Function: apiCheckMobileDeviceStatus: '+strInput)
  getBearerToken();
  var resultDevice = getMobileDeviceIDJSON(strInput);
  if (resultDevice.totalCount >= 1) {
    console.log("MSU:"+resultDevice.totalCount);
    var resultManagedSoftwareUpdate = getMobileDeviceManagedSoftwareUpdateStatus(resultDevice.results[0].mobileDeviceId);
    var resultLogHistory = retrieveLogs(resultDevice.results[0].hardware.serialNumber);
  } else {
    console.log("MSU-NO:"+resultDevice.totalCount);
  }
  var resultMobileDeviceGroups = getMobileDeviceGroups(resultDevice.results[0].mobileDeviceId)
  invalidateBearerToken();
  toReturn = {requesterInfo: getRequesterInfo(), deviceInfo: resultDevice, deviceGroups: resultMobileDeviceGroups, deviceSoftwareUpdates: resultManagedSoftwareUpdate, logHistory: resultLogHistory}
  return toReturn;
}

function apiCheckComputerStatus(strInput) {
  writeLog('Requested Single Computer: '+strInput, SEVERITY.DEBUG);
  refreshPermissions();
  toReturn = {};
  //console.log('Function: apiCheckComputerStatus: '+strInput)
  getBearerToken();
  var resultDevice = getComputerIDJSON(strInput);
  if (resultDevice.totalCount >= 1) {
    console.log("MSU:"+resultDevice.totalCount);
    var resultManagedSoftwareUpdate = getComputerManagedSoftwareUpdateStatus(resultDevice.results[0].id);
    var resultLogHistory = retrieveLogs(resultDevice.results[0].hardware.serialNumber);
  } else {
    console.log("MSU-NO:"+resultDevice.totalCount);
  }
  invalidateBearerToken();
  toReturn = {requesterInfo: getRequesterInfo(), deviceInfo: resultDevice, deviceSoftwareUpdates: resultManagedSoftwareUpdate, logHistory: resultLogHistory}
  return toReturn;
}

function apiSiteMobileDeviceReport(strInput) {
  writeLog('Requested Site Mobile Devices: '+strInput, SEVERITY.DEBUG);
  refreshPermissions();
  toReturn = {};
  //console.log('Function: apiSiteMobileDeviceReport: '+strInput)
  getBearerToken();
  var result = getMultipleMobileDevicesJSON(strInput);
  invalidateBearerToken();
  toReturn = {requesterInfo: getRequesterInfo(), deviceInfo: result}
  return toReturn;
}

function apiSiteComputerReport(strInput) {
  writeLog('Requested Site Computers: '+strInput, SEVERITY.DEBUG);
  refreshPermissions();
  toReturn = {};
  //console.log('Function: apiSiteComputerReport: '+strInput)
  getBearerToken();
  var result = getMultipleComputersJSON(strInput);
  invalidateBearerToken();
  toReturn = {requesterInfo: getRequesterInfo(), deviceInfo: result}
  return toReturn;
}

  /****
   * 
   * Single Mobile Device
   * 
   * */

function refreshMobileDevice(strInput) {
  refreshCheck = cache.get(`mobileDevice${strInput}serialNumber`);
  if (refreshCheck) {
    console.log("Mobile Details are cached [ID:"+strInput+"][Serial:"+refreshCheck+"]");
  } else {
    console.log("Mobile Details are NOT Cached ... refresh data ...");
    getMobileDeviceDetails(strInput);
  }
}

function getMobileDeviceIDJSON(strInput) {
  //Determine if the input is a Barcode or a Serial Number
  let filter = '';
  if (strInput.match("^[0-9]{10}$") == null) {
    console.log("Input is a Serial Number");
    filter = 'serialNumber=="'+strInput+'"'
  } else {
    console.log("Input is a Barcode");
    filter = 'assetTag=="'+strInput+'"'
  }
  const API_URL = `${JAMF_PRO_URL}/api/v2/mobile-devices/detail?section=GENERAL&section=HARDWARE&section=USER_AND_LOCATION&section=SECURITY&section=PROFILES&page=0&page-size=10&sort=assetTag%3Aasc&filter=${encodeURI(filter)}`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  const responseContent = JSON.parse(response.getContentText())

  //IF the total count is >0 Add the mobileDevice to the stored results for use by server-side code later
  if (responseContent.totalCount > 0) {
    cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}serialNumber`, responseContent.results[0].hardware.serialNumber);
    cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}name`, responseContent.results[0].general.displayName);
    //cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}managementId`, responseContent.results[0].general.managementId); ///not included in this API Endpoint
    cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}assetTag`, responseContent.results[0].general.assetTag);
    //cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}assetSite`, (responseContent.results[0].general.extensionAttributes?.find(obj => { return obj.name === "ASSET - Site"})?)?.value[0]);
    cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}assetSite`, responseContent.results[0].general.extensionAttributes?.find(obj => { return obj.name === "ASSET - Site"})?.value[0]);
    cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}room`, responseContent.results[0].userAndLocation.room);
    cache.put(`mobileDevice${responseContent.results[0].mobileDeviceId}username`, responseContent.results[0].userAndLocation.username);
  }
  
  return responseContent;
}

function getMobileDeviceDetails(strInput) {
  checkTokenExpiration();
  const API_URL = `${JAMF_PRO_URL}/api/v2/mobile-devices/${strInput}/detail`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  const responseContent = JSON.parse(response.getContentText());
  console.log(responseCode);
  //console.log(responseContent);

  if (responseCode == 200) {
    console.log("Storing data in Cache...");
    cache.put(`mobileDevice${responseContent.id}serialNumber`, responseContent.serialNumber);
    cache.put(`mobileDevice${responseContent.id}name`, responseContent.name);
    cache.put(`mobileDevice${responseContent.id}managementId`, responseContent.managementId);
    cache.put(`mobileDevice${responseContent.id}assetTag`, responseContent.assetTag);
    cache.put(`mobileDevice${responseContent.id}assetSite`, (responseContent.extensionAttributes.find(obj => { return obj.name === "ASSET - Site"})).value[0]);
    cache.put(`mobileDevice${responseContent.id}room`, responseContent.location.room);
    cache.put(`mobileDevice${responseContent.id}username`, responseContent.location.username);
  }
}

function getMobileDeviceGroups(strInput) {
  checkTokenExpiration();
  const API_URL = `${JAMF_PRO_URL}/JSSResource/mobiledevices/id/${strInput}`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  const responseContent = JSON.parse(response.getContentText());
  console.log(responseCode);
  //console.log(responseContent);
  //console.log("Mobile Device Groups:");
  //console.log(responseContent.mobile_device.mobile_device_groups);

  if (responseCode == 200) {
    console.log("Found Mobile Device Groups!");
    return responseContent.mobile_device.mobile_device_groups;
  } else {
    console.log("Error finding mobile device groups");
    return false;
  }

  
}
  /****
   * 
   * Single Computer
   * 
   * */

function refreshComputer(strInput) {
  refreshCheck = cache.get(`computer${strInput}serialNumber`);
  if (refreshCheck) {
    console.log("Computer Details are cached");
  } else {
    console.log("Computer Details are NOT Cached ... refresh data ...");
    getComputerDetails(strInput);
  }
}

function getComputerIDJSON(strInput) {
  //Determine if the input is a Barcode or a Serial Number
  let filter = '';
  if (strInput.match("^[0-9]{10}$") == null) {
    console.log("Input is a Serial Number");
    filter = 'hardware.serialNumber=="'+strInput+'"'
  } else {
    console.log("Input is a Barcode");
    filter = 'general.assetTag=="'+strInput+'"'
  }
  const API_URL = `${JAMF_PRO_URL}/api/v1/computers-inventory?section=GENERAL&section=HARDWARE&section=USER_AND_LOCATION&section=SECURITY&section=OPERATING_SYSTEM&section=EXTENSION_ATTRIBUTES&section=DISK_ENCRYPTION&section=LOCAL_USER_ACCOUNTS&section=STORAGE&page=0&page-size=10&sort=assetTag%3Aasc&filter=${encodeURI(filter)}`;
  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  const responseContent = JSON.parse(response.getContentText())
  //console.log(API_URL);
  console.log("Response Code: getComputerIDJSON: "+responseCode);
  //console.log(response.getContentText());

  //IF the total count is >0, Add the computer to the stored results for use by server-side code later
  if (responseContent.totalCount > 0) {
    cache.put(`computer${responseContent.results[0].id}serialNumber`, responseContent.results[0].hardware.serialNumber);
    cache.put(`computer${responseContent.results[0].id}name`, responseContent.results[0].general.name);
    cache.put(`computer${responseContent.results[0].id}managementId`, responseContent.results[0].general.managementId);
    cache.put(`computer${responseContent.results[0].id}assetTag`, responseContent.results[0].general.assetTag);
    cache.put(`computer${responseContent.results[0].id}assetSite`, (responseContent.results[0].general.extensionAttributes.find(obj => { return obj.name === "ASSET - Site"})).values[0]);
    cache.put(`computer${responseContent.results[0].id}room`, responseContent.results[0].userAndLocation.room);
    cache.put(`computer${responseContent.results[0].id}username`, responseContent.results[0].userAndLocation.username);
  }
  return responseContent;
}

function getComputerDetails(strInput) {
  checkTokenExpiration();
  const API_URL = `${JAMF_PRO_URL}/api/v1/computers-inventory-detail/${strInput}`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  const responseContent = JSON.parse(response.getContentText());
  console.log(responseCode);
  console.log(responseContent);

  if (responseCode == 200) {
    cache.put(`computer${responseContent.id}serialNumber`, responseContent.hardware.serialNumber);
    cache.put(`computer${responseContent.id}name`, responseContent.general.name);
    cache.put(`computer${responseContent.id}managementId`, responseContent.general.managementId);
    cache.put(`computer${responseContent.id}assetTag`, responseContent.general.assetTag);
    cache.put(`computer${responseContent.id}assetSite`, (responseContent.general.extensionAttributes.find(obj => { return obj.name === "ASSET - Site"})).values[0]);
    cache.put(`computer${responseContent.id}room`, responseContent.userAndLocation.room);
    cache.put(`computer${responseContent.id}username`, responseContent.userAndLocation.username);
  }
}


  /****
   * 
   * Get Managed Software Updates Statuses
   * 
   * */

function getMobileDeviceManagedSoftwareUpdateStatus(inputDeviceId) {
  const API_URL = `${JAMF_PRO_URL}/api/v1/managed-software-updates/update-statuses/mobile-devices/${inputDeviceId}`;
  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();

  console.log(API_URL);
  console.log("Response Code: getComputerManagedSoftwareUpdatePlan: "+responseCode);

  return JSON.parse(response.getContentText());
}

function getComputerManagedSoftwareUpdateStatus(inputDeviceId) {
  const API_URL = `${JAMF_PRO_URL}/api/v1/managed-software-updates/update-statuses/computers/${inputDeviceId}`;
  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();

  console.log(API_URL);
  console.log("Response Code: getComputerManagedSoftwareUpdatePlan: "+responseCode);

  return JSON.parse(response.getContentText());
}


  /****
   * 
   * Multiple Computers/Devices
   * 
   * */

function getMultipleMobileDevicesJSON(strInput) {
  let filter = SITE_FILTER[strInput];
  const API_URL = `${JAMF_PRO_URL}/api/v2/mobile-devices/detail?section=GENERAL&section=HARDWARE&section=USER_AND_LOCATION&section=SECURITY&page=0&page-size=2000&sort=osVersion%3Aasc&filter=room${encodeURI(filter)}`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  //const mobileDeviceDetails = JSON.parse(response.getContentText());

  console.log(responseCode);

  return JSON.parse(response.getContentText());
}

function getMultipleComputersJSON(strInput) {
  let filter = SITE_FILTER[strInput];
  const API_URL = `${JAMF_PRO_URL}/api/v1/computers-inventory?section=GENERAL&section=HARDWARE&section=USER_AND_LOCATION&section=SECURITY&section=OPERATING_SYSTEM&page=0&page-size=1000&sort=operatingSystem.version%3Aasc&filter=userAndLocation.room${encodeURI(filter)}`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  //const mobileDeviceDetails = JSON.parse(response.getContentText());

  console.log(responseCode);

  return JSON.parse(response.getContentText());
}

  /****
   * 
   * Clear Passcode
   * 
   * */
function apiClearPasscode(inputDeviceId) {
  refreshPermissions();
  refreshMobileDevice(inputDeviceId);
  //For security, check that the id submitted, matches an id in the cache 
  checkSerial = cache.get(`mobileDevice${inputDeviceId}serialNumber`);
  checkPermissions = checkActionPermissions("mobileDevice", inputDeviceId, "Clear Passcode", false); //throws if fails
  writeLog('Requested Clear Passcode: '+checkSerial+' [ID:'+inputDeviceId+']', SEVERITY.INFO);

  toReturn = {};
  var result = sendCommandMobileDevice(inputDeviceId, 'ClearPasscode');
  invalidateBearerToken();
  return result;
}

function sendCommandMobileDevice(inputDeviceId, inputCommand) {
  checkTokenExpiration();
  API_URL = `${JAMF_PRO_URL}/JSSResource/mobiledevicecommands/command/${inputCommand}/id/${inputDeviceId}`;
  console.log(API_URL);
  const options = {method: 'POST', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  console.log(responseCode);
  console.log(response.getContentText());
  if (responseCode != 201) {
    throw 'Unable to clear passcode [ID:'+inputDeviceId+']';
  }
  return responseCode;
}


  /****
   * 
   * FILEVAULT
   * 
   * */
function apiGetFileVaultKey(strInputId) {
  refreshPermissions();
  refreshComputer(strInputId);
  //For security, check that the id submitted, matches an id in the cache
  checkSerial = cache.get(`computer${strInputId}serialNumber`);
  checkName = cache.get(`computer${strInputId}name`);
  checkPermissions = checkActionPermissions("computer", strInputId, "FileVault Key", false); //throws if fails
  writeLog('Requested FileVault Key: '+checkSerial+' [ID:'+strInputId+'][Name:'+checkName+']', SEVERITY.INFO);
 
  toReturn = {};
  var result = getFileVaultKey(strInputId);
  invalidateBearerToken();

  return result;
}

function getFileVaultKey(strInput) {
  checkTokenExpiration();
  const API_URL = `${JAMF_PRO_URL}/api/v1/computers-inventory/${strInput}/filevault`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  //const mobileDeviceDetails = JSON.parse(response.getContentText());

  console.log(responseCode);
  return JSON.parse(response.getContentText());
}

  /****
   * 
   * LAPS
   * 
   * */
function apiGetLAPSPassword(strInputId) {
  refreshPermissions();
  refreshComputer(strInputId);
  //For security, check that the id submitted, matches an id in the cache
  checkSerial = cache.get(`computer${strInputId}serialNumber`);
  checkManagementId = cache.get(`computer${strInputId}managementId`);
  checkPermissions = checkActionPermissions("computer", strInputId, "LAPS Password", false); //throws if fails
  writeLog('Requested LAPS Password: '+checkSerial+' [ID:'+strInputId+'][ManagementId:'+checkManagementId+']', SEVERITY.INFO);

  toReturn = {};
  var result = getLAPSPassword(checkManagementId);
  invalidateBearerToken();
  return result;
}

//strInput is the computer's managementId
function getLAPSPassword(strInput) {
  checkTokenExpiration();
  adminUsername = 'qwaszx';
  const API_URL = `${JAMF_PRO_URL}/api/v2/local-admin-password/${strInput}/account/${adminUsername}/password`;
  console.log(API_URL);

  const options = {method: 'GET', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  //const mobileDeviceDetails = JSON.parse(response.getContentText());

  console.log(responseCode);
  return JSON.parse(response.getContentText());
}


  /****
   * 
   * Redeploy JAMF Management Framework
   * 
   * */
function apiRedeployJAMF(strInputId) {
  refreshPermissions();
  refreshComputer(strInputId);
  checkSerial = cache.get(`computer${strInputId}serialNumber`);
  checkPermissions = checkActionPermissions("computer", strInputId, "Redeploy JAMF Framework", true); //throws if fails
  writeLog('Requested Redeploy JAMF Framework: '+checkSerial+' [ID:'+strInputId+']', SEVERITY.INFO);

  toReturn = {};
  var result = redeployJAMF(strInputId);
  invalidateBearerToken();
  return result;
}

//strInput is the computer's JAMF ID
function redeployJAMF(strInput) {
  checkTokenExpiration();
  const API_URL = `${JAMF_PRO_URL}/api/v1/jamf-management-framework/redeploy/${strInput}`;
  console.log(API_URL);

  const options = {method: 'POST', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json'}};
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();

  console.log(responseCode);
  console.log(JSON.parse(response.getContentText()));
  return JSON.parse(response.getContentText());
}

 /****
   * 
   * Software Update
   * 
   * */

function apiSoftwareUpdate(strInputId, strInputType, strInputCommand) {
  refreshPermissions();
  //For security, check that the id submitted, matches an id in the cache
  let checkSerial = null;
  let checkPermissions = null;
  switch (strInputType) {
    case 'COMPUTER':
      console.log("Checking Computer");
      refreshComputer(strInputId);
      checkSerial = cache.get(`computer${strInputId}serialNumber`);
      checkPermissions = checkActionPermissions("computer", strInputId, "Software Update", true); //throws if fails
      break;
    case 'MOBILE_DEVICE':
      console.log("Checking Mobile Device");
      refreshMobileDevice(strInputId);
      checkSerial = cache.get(`mobiledevice${strInputId}serialNumber`);
      checkPermissions = checkActionPermissions("mobileDevice", strInputId, "Software Update", true); //throws if fails
      break;
  };
  writeLog('Requested Software Update: '+checkSerial+' [ID:'+strInputId+'][COMMAND:'+strInputCommand+']', SEVERITY.INFO);

  var result = softwareUpdate(strInputId, strInputType, strInputCommand);
  invalidateBearerToken();
  return result;
}

function softwareUpdate(strInputId, strInputType, strInputCommand) {
  checkTokenExpiration();
  const API_URL = `${JAMF_PRO_URL}/api/v1/managed-software-updates/plans`;
  console.log(API_URL);

  const requestBody = JSON.stringify({
    devices: [{objectType: strInputType, deviceId: strInputId}],
    config: {
      updateAction: strInputCommand,
      versionType: 'LATEST_ANY'
    }
  });

  const options = {method: 'POST', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json', 'content-type': 'application/json'}, payload: requestBody};

  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  console.log(responseCode);
  console.log(JSON.parse(response.getContentText()));
  return JSON.parse(response.getContentText());
}

 /****
   * 
   * Group Membership 
   * 
   * */


function apiUpdateMobileDeviceGroup(inputDeviceId, inputGroupId, inputCommand) {
  refreshPermissions();
  refreshMobileDevice(inputDeviceId);
  //For security, check that the id submitted, matches an id in the cache 
  checkSerial = cache.get(`mobileDevice${inputDeviceId}serialNumber`);
  checkPermissions = checkActionPermissions("mobileDevice", inputDeviceId, `Update Mobile Group ${inputGroupId} - ${inputCommand}`, false); //throws if fails
  
  console.log("apiUpdateMobileDeviceGroup");
  console.log("Checking Against Known Group IDs/Names");
  console.log(mobileDeviceGroupNameMap);
  const mobileDeviceGroupName = mobileDeviceGroupNameMap[inputGroupId]
  if (mobileDeviceGroupName == null) {
    writeLog('GroupName Not Found - Requested Update Mobile Group: '+checkSerial+' [ID:'+inputDeviceId+'][GroupID: '+inputGroupId+']['+inputCommand+']', SEVERITY.ERROR);
    throw 'GroupName Not Found - Requested Update Mobile Group: '+checkSerial+' [ID:'+inputDeviceId+'][GroupID: '+inputGroupId+']['+inputCommand+']';
    return false;
  }
  writeLog('Requested Update Mobile Group: '+checkSerial+' [ID:'+inputDeviceId+'][GroupID: '+inputGroupId+']['+inputCommand+']', SEVERITY.INFO);

  toReturn = {};
  var result = updateMobileDeviceGroup(inputDeviceId, inputGroupId, inputCommand, mobileDeviceGroupName);
  invalidateBearerToken();
  return result;
}

function updateMobileDeviceGroup(inputDeviceId, inputGroupId, inputCommand, inputGroupName) {
  checkTokenExpiration();

  const API_URL = `${JAMF_PRO_URL}/api/v1/mobile-device-groups/static-groups/${inputGroupId}`;
  console.log(API_URL);

  const requestBody = JSON.stringify({
    groupName: inputGroupName,
    siteId: "-1",
    assignments: [{mobileDeviceId: inputDeviceId, selected: inputCommand}],
  });

  const options = {method: 'PATCH', headers: {Authorization: `Bearer ${bearerToken.access_token}`, accept: 'application/json', 'content-type': 'application/json'}, payload: requestBody};

  console.log(options);
  const response = UrlFetchApp.fetch(API_URL, options)
  const responseCode = response.getResponseCode();
  console.log(responseCode);
  console.log(JSON.parse(response.getContentText()));
  return JSON.parse(response.getContentText());
}

 /****
   * 
   * Permissions Check
   * 
   * */

//EXAMPLES:
//checkActionPermissions("mobileDevice", 123, "Software Update", false) ///Check your case!!!! mobileDevice must have the uppercase D!
//checkActionPermissions("computer", 123, "Redeploy JAMF Framework", true)
function checkActionPermissions(strInputType, strInputId, strActionDescription, boolGlobalECRequired) {

  if (boolGlobalECRequired) {
    if (userPermissions.accessGlobal == "true" && userPermissions.accessEC == "true") {
      console.log('Permissions Check OK - (Required Global & EC)');
      return true;
    } else {
      console.log('Permissions Check FAIL - (Required Global & EC)');
      writeLog('Requested '+strActionDescription+' but did not have permission: [ID:'+strInputId+']', SEVERITY.WARNING);
      throw 'Requested '+strActionDescription+' but did not have permission: [ID:'+strInputId+']';
    }
  } else {
    //Get the device information
    itemPrefix = String(strInputType+strInputId);  console.log("ItemPrefix: "+itemPrefix)
    itemRoom = cache.get(itemPrefix+'room');  console.log("Found Item Room: "+itemRoom);
    itemAssetSite = cache.get(itemPrefix+'assetSite');  console.log("Found Item ASSET Site: "+itemAssetSite);
    itemUsername = cache.get(itemPrefix+'username');  console.log("Found Item Username: "+itemUsername);
    console.log("User Permissions:");
    console.log(userPermissions);
    console.log("User Site Permissions:");
    console.log(userPermissions.accessSite);
    console.log(userPermissions.accessSite.includes(itemAssetSite));
    if (userPermissions.accessGlobal == "true" || userPermissions.accessSite.includes(itemRoom) || userPermissions.accessSite.includes(itemAssetSite)) {
      console.log('Permissions Check OK - (Has Global or User Site or ASSET Site)');
      return true;
    } else {
      ///check to see if the device belongs to the requester
      let adminUsername = activeUser.username;
      if (adminUsername.includes("-")) {
        //Requester account is an admin
        let splitUsername = adminUsername.split("-");
        let standardAccount = splitUsername[0] + "@fcps.edu";
        console.log("Standard Username is " + standardAccount);
        console.log(itemUsername);
        if (standardAccount.toLowerCase() == itemUsername.toLowerCase()) {
          //User did not have Global or Site admin rights, but this computer/device belongs to their standard account
          console.log('Permissions Check OK - (Own Device)');
          return true;
        } else {
          //User did not have Global or Site admin rights, DID have a - in their username, but this is not their device/computer
          writeLog('Requested '+strActionDescription+' but did not have permission: [ID:'+strInputId+'] (B)', SEVERITY.WARNING);
          throw 'Requested '+strActionDescription+' but did not have permission: [ID:'+strInputId+'] (B)';
        }
      } else {
        //User did not have Global or Site admin rights, and did not have a - in their username
        writeLog('Requested '+strActionDescription+' but did not have permission: [ID:'+strInputId+'] (A)', SEVERITY.WARNING);
        throw 'Requested '+strActionDescription+' but did not have permission: [ID:'+strInputId+'] (A)';
      }
    }
  }
  return true;
}


 /****
   * 
   * OTHER
   * 
   * */

function setRequestOptions(method, headers = { Authorization: `Bearer ${bearerToken.access_token}` }, contentType = null, payload = null, accept = null) {
  const options = {
    method,
    muteHttpExceptions: true
  };
  options.headers = {
    ...headers
  };
  if (contentType) {
    options.contentType = contentType;
  }
  if (payload) {
    options.payload = payload;
  }
  if (accept) {
    options.accept = payload;
  }
  return options;
}

function getRequesterInfo() {
  return {activeAdminUser: userPermissions.username, accessView: userPermissions.accessView, accessGlobal: userPermissions.accessGlobal, accessEC: userPermissions.accessEC, accessFS: userPermissions.accessFS, accessSite: userPermissions.accessSite}
}
///NOT USED YET
function validateResponse(statusCode, responseCode, objectName) {
  // Check if the response code is success
  if (statusCode === responseCode) {
    Logger.log(`${SUCCESS}${objectName}.`);
  } else {
    Logger.log(`${objectName}${ERROR}${responseCode}`);
  }
}

