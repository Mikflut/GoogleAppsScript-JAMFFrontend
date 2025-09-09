
//
//Logging was inspired by this site ... but it was too complicated, so I made it very, very simple!
//https://apptivasoftware.com/blog/how-to-write-google-apps-script-logs-into-google-sheets/
//


function testLogging() {
  writeLog('This is a DEBUG Message', SEVERITY.DEBUG);
  writeLog('This is an INFO Message', SEVERITY.INFO);
  writeLog('This is a WARNING Message', SEVERITY.WARNING);
  writeLog('This is an ERROR Message', SEVERITY.ERROR);
}

function testLogging2() {
  retrieveLogs("FVHHVPENQ6L4");
}

// Mimicx an Enum for Severity Levels
const SEVERITY = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR'
};

const loggingSpreadsheet = SpreadsheetApp.openById(LOGGING_SHEETID);
const logSheet = loggingSpreadsheet.getSheetByName(LOGGING_SHEETNAME);
const scriptTimeZone = Session.getScriptTimeZone();

function writeLog(inputMessage, inputSeverity) {
  //THIS FUNCTION INTENTIONALLY uses the REAL Session.getActiveUser().getEmail() function, instead of the stored activeuser.username, to make sure the REAL user is always stored in the log file
  console.log('['+inputSeverity+"] "+inputMessage);
  const timestamp = new Date();
  const formattedTimestamp = Utilities.formatDate(timestamp, scriptTimeZone, "yyyy-MM-dd HH:mm:ss");
  //Timestamp, Severity, MEssage
  logSheet.appendRow([formattedTimestamp, inputSeverity, inputMessage, Session.getActiveUser().getEmail()]);
}

function retrieveLogs(inputSerial) {
  //Get all rows from the logging spreadsheet that match the serial number
  const data = logSheet.getDataRange().getValues();
  const matchingRows = [];

  // Assuming serial number is in the third column (index 2)
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][2]).includes(inputSerial) && String(data[i][1]) !== "DEBUG") {
      matchingRows.push(data[i]);
      //matchingRows.push([data[i][0], data[i][1], data[i][2], data[i][3]]); // Push the entire row
    }
  }
  //Hide the ManagementID from the logs, and change the date/time format
  const managementIdRegex = /\[ManagementId:[\w-]+\]/g;
  for (let i = 0; i < matchingRows.length; i++) {
    matchingRows[i][0] = Utilities.formatDate(matchingRows[i][0], scriptTimeZone, "yyyy-MM-dd HH:mm:ss z");
    matchingRows[i][2] = matchingRows[i][2].replace(managementIdRegex, "");
  }
  return matchingRows;
}


