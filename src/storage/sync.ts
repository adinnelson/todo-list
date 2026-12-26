let client: google.accounts.oauth2.TokenClient | null = null;
let token: string | null = null;

let tasksFileID: string | null = null;

let syncsQueuedCounter: number = 0;
let syncInProgress: boolean = false;
let syncPromise: Promise<void> | null = null;

/** Creates and stores the oauth2 token client */
function storeClient(jsonTasks: string, overwriteLocalState: (jsonData: string) => void) {
  // Note: prompt: '' acquires a new token (with a pop-up) without requiring the user to choose their account again
  
  client = google.accounts.oauth2.initTokenClient({
    client_id: '100915816218-p6bpkg9dshpd5h6u4jc2fr4dbchsm4v7.apps.googleusercontent.com',
    scope: 'https://www.googleapis.com/auth/drive.appdata',
    prompt: '',
    callback: (response) => {
      // This callback runs on requestAccessToken()
      token = response.access_token;
      syncPromise = doSync(jsonTasks, overwriteLocalState);
    },
  });
}

/*
On first sync:
- If there are no local tasks, retrieve online tasks or create a file to store new tasks
- If there are existing local tasks and the file ID is not set, a) there is no file yet or b) the file ID has not been retrieved
  a) Create the file and put the local tasks in it
  b) Pull drive tasks, append to end of local tasks, and forcefully sync local and drive data to merged tasks list.

On subsequent syncs:
- Use local tasks as ground truth and overwrite drive data
  NOTE: This means having multiple tabs open will destroy data, until conflict checking or polling

 */
async function doSync(jsonTasks: string, overwriteLocalState: (jsonData: string) => void) {
  if (syncInProgress === true) {
    syncsQueuedCounter++;
    const syncID = syncsQueuedCounter;

    // doSync waits on the previous syncPromise, either the running sync or the latest queued one,
    // excluding itself because syncPromise is set on the first suspension in an async function.
    await syncPromise;

    if (syncID < syncsQueuedCounter) {
      return; // There is a more recent sync attempt
    }
  }

  syncInProgress = true;

  if (tasksFileID === null) {
    tasksFileID = await getDriveTasksFileID();
    await onFirstSync();
  }
  else {
    await createOrUpdateTasks();
  }
  
  syncInProgress = false;

  // Return the ID of the first file in Drive, or null
  async function getDriveTasksFileID() {
    const response = await fetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder", {
      method: "GET",
      headers: {
        "Authorization": "Bearer " + token,
        "Accept": "application/JSON",
      },
    });

    const data = await response.json();
    
    if (data.files.length > 0 && data.files[0].name === "tasks.json") {
      return data.files[0].id;
    }
    else {
      return null;
    }
  }

  /** Update the tasks JSON in Drive, or create it if it does not exist */
  async function createOrUpdateTasks() {
    console.log("CREATING (or updating existing) FILE");

    // These change depending on PATCH or POST
    const ifPatch: string = tasksFileID !== null ? '/' + tasksFileID : '';
    const URI: string = `https://www.googleapis.com/upload/drive/v3/files${ifPatch}?uploadType=multipart`
    const method: string = tasksFileID !== null ? 'PATCH' : 'POST';
    const metadata = tasksFileID !== null ? {
      // Empty if patching
    } : {
      name: 'tasks.json',
      parents: ['appDataFolder'],
    };

    // Required despite sending file all at once
    const boundary = 'foo_bar_baz';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const requestBody = new Blob([
      `--${boundary}\r\n`,
      'Content-Type: application/json; charset=UTF-8\r\n\r\n',
      JSON.stringify(metadata),
      delimiter,
      `Content-Type: application/json\r\n\r\n`,
      jsonTasks,
      closeDelimiter,
    ]);

    const response = await fetch(
      URI,
      {
        method: method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: requestBody,
      }
    );
    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }
    return response.json();
  }

  /** Get the tasks stored in Drive and return as text */
  async function getDriveTasksJSON() {
    if (tasksFileID === null) {
      throw new Error ("sync.doSync.getDriveTasksJSON: Tasks file ID is unexpectedly null.");
    }

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${tasksFileID}/?alt=media`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      }
    );
    if (!response.ok) {
      throw new Error (`Fetch failed: ${response.statusText}`);
    }

    return response.text();
  }

  /** Take two object lists represented as text and combines them into one list naively */
  async function mergeJSONDataStrs(listA: string, listB: string) {
    const listAParsed: any = JSON.parse(listA);
    const listBParsed: any = JSON.parse(listB);

    console.log("listBJSON ", listB);
    console.log("listAParsed ", listAParsed);

    const combinedList: any = [...listAParsed, ...listBParsed];

    console.log("combined ", combinedList);

    return JSON.stringify(combinedList);
  }

  /** Runs on first sync instead of createOrUpdateTasks(); */
  async function onFirstSync() {
    if (tasksFileID === null) {
      await createOrUpdateTasks();
      return;
    }
    
    const jsonDataStr: string = await getDriveTasksJSON();

    // No local tasks if jsonTasks only contains an empty array
    const noLocalTasks: boolean = jsonTasks.length === 2;

    /* No local tasks */
    if (noLocalTasks) {
      // Retrieve drive data and overwrite local tasks
      overwriteLocalState(jsonDataStr);
    } /* Existing local tasks */
    else {
      // Pull drive data (already have in jsonData)

      // Append drive data to local list
      const mergedDataStr: string = await mergeJSONDataStrs(jsonTasks, jsonDataStr);

      jsonTasks = mergedDataStr;
      
      // Overwrite local tasks and drive data with merged tasks
      overwriteLocalState(mergedDataStr);
      await createOrUpdateTasks();
    }
  }
}

/** Given a list of tasks and a function to update local task state, syncs the local and Drive tasks */
export default function sync(jsonTasks: string, overwriteLocalState: (jsonData: string) => void) {
  // Create client if null
  if (client === null) {
    storeClient(jsonTasks, overwriteLocalState);
  }

  if (token === null) {
    // Runs callback, containing doSync, when token is null
    // NOTE: requestAccessToken() returns immediately, await is not possible without turning it into a promise hence doSync and sync separate.
    client!.requestAccessToken();
  }
  else {
    // Runs immediately when token isn't null
    syncPromise = doSync(jsonTasks, overwriteLocalState);
  }
}

/*
async function listAppdata() {
  const response = await fetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder", {
    method: "GET",
    headers: {
      "Authorization": "Bearer " + token,
      "Accept": "application/JSON",
    },
  });

  const test = response.json();
  console.log("Google drive response? " + response.ok, test);
}
 */
