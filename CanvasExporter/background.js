// background.js

let popupWindowId = null;
let popupId = null;
let webId = null;

let auth = null;
let data = null;

// DEBUG
const debug = 0;

// ----------------------
// -- DATA INTERFACING --
// ----------------------

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  switch (msg.type) {
    case "initialize":
      fetchInitialize().then(() => {
        sendResponse(data);
      });
      return true;
    case "fetchStudentResult":
      fetchStudentResult(msg.idx).then(data => sendResponse(data));
      return true;
    case "requestPopup":
      if ((webId == msg.webId) || (popupId == null)) {
        webId = msg.webId;
        requestPopup();
        return;
      }
      webId = msg.webId;
      chrome.tabs.remove(popupId, () => {
        requestPopup();
      });
    default:
      cErr("Strange worker request ", msg.type);
  }
});

// background.js
// chrome.webRequest.onBeforeSendHeaders.addListener(
//   (details) => {
//     if (auth != null) return {};
//     // Filter only the quiz session API requests
//     if (details.url.includes("/session_item_results")) {

//       const authHeader = details.requestHeaders.find(h => h.name.toLowerCase() === "authorization");
//       if (authHeader) {
//         auth = authHeader.value;
//         cInfo("Captured Authorization:", authHeader.value);
//         //chrome.tabs.sendMessage(popupId, {type: "acquireAuth", auth: auth});
//       }
//     }
//     return {};
//   },
//   { urls: ["*://*.quiz-api-iad-prod.instructure.com/*"] },
//   ["requestHeaders"]
// );

async function fetchInitialize() {
  auth = await getAuthToken();
  data = await getStudentData();
  // Update visual!
}

async function getAuthToken() {
  cInfo("Getting auth token...");
  let frames = await chrome.webNavigation.getAllFrames({ tabId: webId });
    const frame = frames.find(f => f.url.includes("wisconsin--madison.quiz-lti-iad-prod.instructure"));
    if (!frame) { cErr("No auth frame found!"); return; }
    const res = await chrome.scripting.executeScript({
      target: { tabId: webId, frameIds: [frame.frameId] },
      func: () => sessionStorage.access_token
    });
    if (chrome.runtime.lastError) { cErr("Script error:", chrome.runtime.lastError.message); return; }
    //const accessToken = res?.[0]?.result;
    cInfo("Auth token found in sessionStorage!");
    return `Bearer ${res?.[0]?.result}`;
}

async function getStudentData() {
  cInfo("Sending execute request for student data...");
  const results = await chrome.scripting.executeScript({
    target: {tabId: webId},
    world: 'MAIN',
    func: () => window.jsonData
  });
  if (results == null || results[0] == null) {
    cErr("Data not found!");
    return null;
  }
  cInfo("Student data recieved!");
  return results[0].result;
}

async function fetchStudentResult(studIndex) {
  cInfo("Fetching student with idx", studIndex);
  let info = data.studentsWithSubmissions[studIndex];
  cInfo("Identified", info.name, `(${info.id})`);

  let externalURL = info.submission.external_tool_url.split(/&|=/);

  let sessId = externalURL[1];
  let quizSess = externalURL[3];

  tToken = await fetchTToken(sessId);

  // Get Quiz Session
  let sessInfo = await fetchSessionBase(quizSess, tToken);
  if (sessInfo == null) return;
  let resNum = sessInfo.authoritative_result.id;

  // Get Sessions
  let retItems = await fetchSessionItem(quizSess, tToken);
  let retAns = await fetchSessionRes(quizSess, resNum, tToken);
  
  return {questions: retItems, answer: retAns};
}

async function fetchTToken(sessId, tToken) {
  cInfo("Fetching temp token...");
  let ret = await authFetch(`https://wisconsin--madison.quiz-lti-iad-prod.instructure.com/api/participant_sessions/${sessId}/grade`, tToken);
  cInfo("Fetched temp token!");
  return ret.token;
}

async function fetchSessionBase(quizSess, tToken) {
  cInfo("Fetching quiz base...");
  let ret = await authFetch(`https://wisconsin--madison.quiz-api-iad-prod.instructure.com/api/quiz_sessions/${quizSess}?anonymous_grading=false`, tToken);
  cInfo("Quiz submission base!");
  return ret;
}

async function fetchSessionItem(quizSess, tToken) {
  cInfo("Fetching quiz submission...");
  let ret = await authFetch(`https://wisconsin--madison.quiz-api-iad-prod.instructure.com/api/quiz_sessions/${quizSess}/session_items`, tToken);
  cInfo("Quiz submission recieved!");
  return ret;
}

async function fetchSessionRes(quizSess, resNum, tToken) {
  cInfo("Fetching quiz data...");
  let ret = await authFetch(`https://wisconsin--madison.quiz-api-iad-prod.instructure.com/api/quiz_sessions/${quizSess}/results/${resNum}/session_item_results`, tToken);
  cInfo("Quiz data recieved!");
  return ret;
}

async function authFetch(path, authentification = auth) {
  if (auth == null) { cErr("Auth is null!"); return null; }
  let res = await fetch(path, {
    method: "GET",
    headers: {
      authorization: `${authentification}`
    }
  });
  return res.json();
}

// ----------------------
// -- CONSOLE METHODS --
// ----------------------

function cInfo(...msg) {
  sendConsole(msg.join(' '), "INFO - Service");
}

function cErr(...msg) {
  sendConsole(msg.join(' '), "ERROR - Service");
}

function sendConsole(msg, status) {
  chrome.tabs.sendMessage(popupId, {type: "consoleMsg", message: msg, status: status});
}

// ---------------------
// -- WINDOW HANDLING --
// ---------------------

function requestPopup() {
  if (popupWindowId !== null) {
    // Check if the window still exists
    chrome.windows.get(popupWindowId, (existingWindow) => {
      if (chrome.runtime.lastError || !existingWindow) createPopup();
      else chrome.windows.update(popupWindowId, { focused: true });
    });
  } else createPopup();
}

function createPopup() {
  chrome.windows.create({
    url: "exporter.html",
    type: "popup",
    width: 400,
    height: 350,
    focused: true
  }, (win) => {
    // Silly Chrome workaround for being silly
    setTimeout(() => {
      chrome.windows.update(win.id, { focused: true });
      // Forward Web ID
      chrome.tabs.sendMessage(popupId, {type: "acquireWebId", webId: webId});
      fetchInitialize();
    }, 200);
    popupWindowId = win.id;
    popupId = win.tabs[0].id;
  });
}

// Cleanup if user manually closes popup
chrome.windows.onRemoved.addListener((id) => {
    if (id === popupWindowId) popupWindowId = null;
});