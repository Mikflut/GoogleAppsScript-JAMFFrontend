
function refreshPermissions() {
  console.log("FUNCTION: refreshPermissions");
  if (Object.keys(userPermissions).length > 0) { 
    console.log("Permissions are already loaded");
    console.log("User Permissions Are: ");  console.log(userPermissions);
  } else {
    refreshCheck = cache.get('userPermissions');
    console.log("Refresh Check:"); 
    console.log(refreshCheck); 
    if (refreshCheck) {
      console.log("Permissions are Cached ... now Loaded");
      console.log(refreshCheck);
      userPermissionsLoading = cache.getAll(['userPermissionsUsername', 'userPermissionsAccessView', 'userPermissionsAccessGlobal', 'userPermissionsAccessEC', 'userPermissionsAccessFS', 'userPermissionsAccessSite']);
      userPermissions = { username: userPermissionsLoading.userPermissionsUsername, accessView: userPermissionsLoading.userPermissionsAccessView, accessGlobal: userPermissionsLoading.userPermissionsAccessGlobal, accessEC: userPermissionsLoading.userPermissionsAccessEC, accessFS: userPermissionsLoading.userPermissionsAccessFS, accessSite: userPermissionsLoading.userPermissionsAccessSite.split(",")};
      console.log("User Permissions Are: ");  console.log(userPermissions);
    } else {
      console.log("Permissions are NOT cached ... check for permissions");
      checkForPermissions();
    }
  }
}

function checkForPermissions() {
  ///NOTE: All Permissions are set as "true" because the cache stores them as strings, not as binary.  Use "true" and NOT true.
  userPermissions = { username: '', accessView: false, accessGlobal: false, accessEC: false, accessFS: false, accessSite: []};
  const loggedInUsername = activeUser.username;
  const loggedInUser = AdminDirectory.Users.get(loggedInUsername);
  userPermissions.username = loggedInUsername;

  //console.log(loggedInUser);
  //console.log(loggedInUser.orgUnitPath)
  //console.log("Pre Processing User Permissions:");
  //console.log(userPermissions);

  //Check to see if the user is one of our approved -a/-c Admin accounts
  if (loggedInUser.orgUnitPath == "/System-Admin/Endpoint Configuration") {
    console.log("User is part of Admin/Endpoint Configuration");
    userPermissions.accessView = "true";
    userPermissions.accessGlobal = "true";
    userPermissions.accessEC = "true";
  } else if (loggedInUser.orgUnitPath == "/System-Admin/ServiceDesk") {
    console.log("User is part of Admin/ServiceDesk");
    userPermissions.accessView = "true";
    userPermissions.accessGlobal = "true";
  } else if (loggedInUser.orgUnitPath == "/System-Admin/TSSpecs") {
    console.log("User is part of Admin/TSSpecs");
    userPermissions.accessView = "true";
  }

  //Get all groups the user is a member of
  var optionalArguments = { "userKey": loggedInUsername}
  var allGroups = AdminDirectory.Groups.list(optionalArguments);
  allGroups.groups.forEach(processGroupPermissions);

  console.log("User Permissions Are: "); console.log(userPermissions);

  // Puts a set of values into the cache with the keys 'foo', 'x', and 'key'.
  // NOTE: Must convert values to string before before setting them with a key, when using this format, that's what we use `${}`
  const values = {
    userPermissions: `${userPermissions.username+","+userPermissions.accessView+","+userPermissions.accessGlobal+","+userPermissions.accessEC+","+userPermissions.accessFS+","+userPermissions.accessSite}`,
    userPermissionsUsername: `${userPermissions.username}`,
    userPermissionsAccessView: `${userPermissions.accessView}`,
    userPermissionsAccessGlobal: `${userPermissions.accessGlobal}`,
    userPermissionsAccessEC: `${userPermissions.accessEC}`,
    userPermissionsAccessFS: `${userPermissions.accessFS}`,
    userPermissionsAccessSite: `${userPermissions.accessSite}`
  };
  cache.putAll(values);

  //Display the Permissions
  //console.log("Cached User Permissions are ..."); console.log(cache.get(`userPermissions`));
  //console.log(cache.get(`userPermissionsAccessView`));
  //console.log(cache.get(`userPermissionsAccessGlobal`));
  //console.log(cache.get(`userPermissionsAccessEC`));
  //console.log(cache.get(`userPermissionsAccessFS`));
  //console.log(cache.get(`userPermissionsAccessSite`));
}

function processGroupPermissions(group) {
  if(group.email == VIEW_GROUP) {
    console.log("User is part of ViewGroup")
    userPermissions.accessView = "true";
  }
  if(group.email == EC_GROUP) {
    console.log("User is part of ECGroup")
    userPermissions.accessEC = "true";
  }
  if(group.email == ADDITITONALGLOBAL_GROUP) {
    console.log("User is part of AdditionalGlobalAccess")
    userPermissions.accessGlobal = "true";
  }
  if(group.email == DEPROVISIONGLOBAL_GROUP) {
    console.log("User is part of FieldServicesGroup")
    userPermissions.accessView = "true";
    userPermissions.accessGlobal = "true";
    userPermissions.accessFS = "true";
  }
  if(group.email.includes('_tsspecs@fcpsschools.net')) {
    //Tried to use .concat here, but it didn't work, so instead we Push and then Flat
    userPermissions.accessSite.push(SITE_ACCESS[group.email]); // for AppleDeviceStatus
    //userPermissions.accessSite.push(GAC_OU_ACCESS[group.email]); // for Google*
    userPermissions.accessSite = userPermissions.accessSite.flat();
  }
}