
const PROPERTIES = PropertiesService.getScriptProperties().getProperties();
const JAMF_PRO_URL = PROPERTIES.JAMF_PRO_URL;
const LOGGING_EMAIL = 'user@domain.net'
const LOGGING_SHEETID = 'YOURSHEETID';
const LOGGING_SHEETNAME = 'Logs';

//group emails MUST be all lower case
const VIEW_GROUP = "viewaccess@domain.net";
const EC_GROUP = "endpointconfiguration@domain.net";
const ADDITITONALGLOBAL_GROUP = "additionalglobalaccess@domain.net"
const DEPROVISIONGLOBAL_GROUP = "deprovisionglobal@domain.net"

const SITE_FILTER = {
  Site_1: '=="Site 1"',
  Site_2: '=="Site 2"',
  Site_3: '=in=("Site 3","Site Three")'
};

