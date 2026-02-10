// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('JobRef AI Extension installed');
});

// Listen for messages from content script or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureJob') {
    // Open popup when FAB is clicked
    chrome.action.openPopup();
  }
});

// Context menu for quick actions
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-job',
    title: 'Save Job to JobRef AI',
    contexts: ['page'],
    documentUrlPatterns: ['https://www.linkedin.com/jobs/*']
  });

  chrome.contextMenus.create({
    id: 'open-dashboard',
    title: 'Open JobRef AI Dashboard',
    contexts: ['all']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'save-job') {
    chrome.action.openPopup();
  } else if (info.menuItemId === 'open-dashboard') {
    chrome.tabs.create({ url: 'http://localhost:3000' });
  }
});
