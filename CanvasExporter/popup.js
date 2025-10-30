// Initialize button with users' preferred color
// const changeColor = document.getElementById('useless');

// chrome.storage.sync.get('color', ({ color }) => {
//   changeColor.style.backgroundColor = color;
// });

// // When the button is clicked, inject setPageBackgroundColor into current page
// changeColor.addEventListener('click', async () => {
//   const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

//   chrome.scripting.executeScript({
//     target: { tabId: tab.id },
//     func: setPageBackgroundColor
//   });
//   console.log("SWAPPPEDD!!!");
// });

// // The body of this function will be executed as a content script inside the
// // current page
// function setPageBackgroundColor() {
//   chrome.storage.sync.get('color', ({ color }) => {
//     document.body.style.backgroundColor = color;
//   });
// }


// Send useful tab data to background proc
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length == 0) return;
      chrome.runtime.sendMessage({type: "requestPopup", webId: tabs[0].id});
    });
setTimeout(() => {
  window.close();
}, 250000);

// if (!window.exporterInject) {
//     chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//         if (message.type === "fetchData") {
//         fetch(message.path, { credentials: "include" })
//             .then(res => res.text())
//             .then(data => sendResponse({ data }))
//             .catch(err => sendResponse({ data: null, error: err }));
//         return true;
//         }
//     });
//     window.exporterInject = true;
// }