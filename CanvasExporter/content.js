// content.js — runs in the page context
// INJECT VALUABLE METHODS

// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   if (msg.type === "GET_JSON_DATA") {
//     // Access any data you want from the page window
//     sendResponse({
//         href: window.location.href,
//         data: window.jsonData
//     });
//   }
// });


// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   if (msg.type === "GET_WINDOW_INFO") {
//     // Access any data you want from the page window
//     sendResponse({
//       href: window.location.href,
//       title: document.title,
//       innerWidth: window.innerWidth,
//       innerHeight: window.innerHeight
//     });
//   }
// });