let webId = null;
let data = null;


// ----------------------
// -- MESSAGE EMITTERS --
// ----------------------

function initializeFn() {
  queryWorker("initialize").then((studentData) => {
    data = studentData;
    console.log(data);
  });
}

function getStudentResult(studentidx) {
  queryWorker("fetchStudentResult", {idx: studentidx}).then((res) => {
    console.log(res);
  });
}

async function queryWorker(reqName, params) {
  cInfo(`Requesting ${reqName} from service worker.`);
  let ret = await chrome.runtime.sendMessage({type: `${reqName}`, ...params});
  if (chrome.runtime.lastError) {
    cErr(`Request ${reqName} Error:`, chrome.runtime.lastError.message);
    return null;
  }
  cInfo(`Request ${reqName} fulfilled.`);
  return ret;
}


// -----------------------
// -- MESSAGE RECIEVERS --
// -----------------------

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  switch (msg.type) {
    case "acquireWebId":
      webId = msg.webId;
      cInfo("Webpage ID", webId, "acquired!");
      break;
    case "consoleMsg":
      sendConsole(msg.message, msg.status);
      break;
    default:
      cErr(`Unkown command ${msg.type}...`);
  }
});


// ----------------------
// -- CONSOLE METHODS --
// ----------------------

function cInfo(...msg) {
  sendConsole(msg.join(' '), "INFO - Local");
}

function cErr(...msg) {
  sendConsole(msg.join(' '), "ERROR - Local");
}

function sendConsole(msg, status) {
  console.log(`[${status}]: ${msg}`);
}


// Poop

  // if (msg.type === "consoleMsg") {
  //   // Access any data you want from the page window
  //   sendResponse({
  //       href: window.location.href,
  //       data: window.jsonData
  //   });
  // }

// Old Poop

// let selectOption = "@G";
// let scrollOption = true;
// let lastReq = null;

// let selectBounds = [0, 0];
// let sOffset = [0, 0, 0];

// INITALIZE DOM LISTENERS

// // Refresh Button
// document.getElementById('refresh').addEventListener('click', () => {
//   let elems = document.getElementById('sResults').children;
//   for (let el of elems) el.classList.add("ancient");
//   selectObserve(null);
//   location.reload();
// });

// // Clear Button
// document.getElementById('clear').addEventListener('click', () => {
//   document.getElementById("sResults").innerHTML = "";
// });

// // Option Select
// document.getElementById('optSelect').addEventListener('change', () => {
//   selectOption = document.getElementById('optSelect').value;
// });

// // Checkbox Visibility
// document.getElementById('archToggle').addEventListener('change', () => {
//   let cb = document.getElementById("archToggle");
//   document.documentElement.style.setProperty("--vis", (cb.checked) ? "block" : "none")
// });

// // Scroll on Request
// document.getElementById('scrollToggle').addEventListener('change', () => {
//   scrollOption = document.getElementById("scrollToggle").checked;
// });

// // Adjust Bounds on Request
// document.getElementById('leftSel').addEventListener('change', () => updateBounds());
// document.getElementById('rightSel').addEventListener('change', () => updateBounds());

// // Bounds Selection Button
// document.getElementById('select').addEventListener('click', () => {
//   selectHighlight();
// });

// // Download Selection Button
// document.getElementById('download').addEventListener('click', () => {
//   let sURL = document.getElementById("selURL").innerText;
//   console.log("Step 0: Started Download...");
//   download(sURL.substring(0, sOffset[1]), sURL.substring(sOffset[2]));  
// });

// // Attribute Appender
// function appendText(root, title, additionText) {
//     let pElem = document.createElement("p");
//     let bElem = document.createElement("b");

//     pElem.classList.add("resultText");
//     bElem.innerText = title + ": ";
    
//     pElem.appendChild(bElem);
//     pElem.appendChild(document.createTextNode(additionText));

//     root.appendChild(pElem);
// }

// function addListing(request, cont, enc) {
//   let resultDiv = document.getElementById("sResults");
//   let newContent = document.createElement("div");
//   newContent.classList.add("resultItem");

//   // Populate paragraphs
//   appendText(newContent, "URL", request.request.url);
//   appendText(newContent, "Time", request.startedDateTime);
//   appendText(newContent, "Mimetype", request.response.content.mimeType);

//   resultDiv.appendChild(newContent);
//   if (scrollOption) newContent.scrollIntoView({behavior: "smooth"});

//   // Add event code
//   newContent.addEventListener('click', (evt) => {
//     let trg = evt.target;
//     if (trg.nodeName === 'P') trg = trg.parentNode;
//     selectObserve(trg);
//   });
// }

// // Refresh
// function refreshPage() {
//     // Query for the active tab in the current window
//     chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
//       if (tabs.length == 0) return;
//       chrome.tabs.reload(tabs[0].id);
//     });
// }

// let fileData;

// // Get Data from Request
// async function fetchAsync(url) {
//   let response;
//   try {
//     response = await fetch(url, {
//       method: 'GET',
//       referrerPolicy: "strict-origin-when-cross-origin"
//     });
//     console.log(response);
//     switch (response.status) {
//       case 200:
//         return await response.arrayBuffer();
//       default:
//         console.error(`Icky status: ${response.status} - ${response.statusText}`);
//     }
//   } catch (error) {
//     console.error('Fetch failed:', error);
//   }
//   return null;
// }

// // Give an integer, returns bool if valid request...
// async function getSeg(prefix, suffix, mid) {
//   const [{result}] = await chrome.scripting.executeScript({
//     target: {tabId: chrome.devtools.inspectedWindow.tabId},
//     args: [`${prefix}${mid}${suffix}`],
//     func: fetchAsync
//   });
//   return result;
// }

// // Async Sleep Function
// function sleep(ms) {
//   return new Promise(res => setTimeout(res, ms));
// }

// async function download(prefix, suffix) {
  
//   // Progress Bar
//   let progress = document.getElementById("progress");
//   let pTooltip = document.getElementById("progressTooltip");
  
//   // Data
//   let blobSize = 1;
//   let bMin = 1;
//   let bMax = 1;

  

//   // Step 1: Determine Max Segement Number
//   progress.style = `width: 15px`;
//   pTooltip.innerText = "Calculating Segment Upper Bound...";

//   let resp;
//   do {
//     bMax <<= 1;
//     console.log(`Step 1: Checking Segment ${bMax}`);
//   } while (resp = await getSeg(prefix, suffix, bMax), resp != null);

//   // Step 2: Binary Search for Segment Amount
//   progress.style = `width: 30px`;
//   pTooltip.innerText = "Calculating Exact Segment Number...";
//   while (bMax >= bMin) {
//     let mid = (bMax+bMin)>>1;
//     console.log(`Step 2: Checking Segment ${mid}`);
//     resp = await getSeg(prefix, suffix, mid);
//     if (resp != null) {
//       blobSize = Math.max(blobSize, mid);
//       bMin = mid+1;
//       continue;
//     }
//     bMax = mid-1;
//   }

//   // Set fileData array Size
//   fileData = new Array(blobSize);  

//   // Single Thread Approach
//   for (let seg = 0; seg < blobSize; ++seg) {
//     let segNum = seg+1;
//     console.log(`Step 2: Downloading Segment ${segNum}`);
//     progress.style = `width: calc(${Math.floor((seg*300) / blobSize)}px + 30px)`;
//     pTooltip.innerText = `Downloading Segment ${segNum}/${blobSize+1}...`;
//     fileData[seg] = await getSeg(prefix, suffix, segNum);
//     // TODO: AJUDST HOW WE MERGE TS FILES...
//     if (fileData[seg] == null) console.log(`BAD SEGMENT ${segNum}`);
//     await sleep(100);
//   }

//   // Download File
//   downloadFile();
// }

// function downloadFile() {
//   let selType = document.getElementById("selMime").innerText;
//   // Progress Bar
//   let progress = document.getElementById("progress");
//   let pTooltip = document.getElementById("progressTooltip");

//   const totalLength = fileData.reduce((acc, buffer) => acc + buffer.byteLength, 0);
//   const combinedBuffer = new Uint8Array(totalLength);
//   let offset = 0;

//   fileData.forEach(buffer => {
//     combinedBuffer.set(new Uint8Array(buffer), offset);
//     offset += buffer.byteLength;
//   });

//   const dataBlob = new Blob([combinedBuffer], {type: selType});
//   const dataURL = URL.createObjectURL(dataBlob);
//   const mule = document.createElement("a");
//   mule.href = dataURL;
//   mule.download = document.getElementById("nameSel").value;
//   mule.click();
//   URL.revokeObjectURL(dataURL);
//   mule.remove();
//   progress.style = `width: 0%`;
//   pTooltip.innerText = "";
// }
