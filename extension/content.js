// Content script - runs on LinkedIn pages
console.log('JobRef AI Extension loaded on LinkedIn');

// Add floating action button to job pages
function addFloatingButton() {
  // Check if we're on a job page
  if (!window.location.href.includes('/jobs/view/') && !window.location.href.includes('/jobs/collections/')) {
    return;
  }

  // Don't add if already exists
  if (document.getElementById('jobref-fab')) {
    return;
  }

  const fab = document.createElement('div');
  fab.id = 'jobref-fab';
  fab.innerHTML = `
    <div class="jobref-fab-button">
      <span class="jobref-fab-icon">⚡</span>
      <span class="jobref-fab-text">Save Job</span>
    </div>
  `;

  fab.addEventListener('click', () => {
    // Send message to background script to open popup
    chrome.runtime.sendMessage({ action: 'captureJob' });
  });

  document.body.appendChild(fab);
}

// Add button when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addFloatingButton);
} else {
  addFloatingButton();
}

// Re-add button when navigating (LinkedIn is a SPA)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(addFloatingButton, 1000);
  }
}).observe(document, { subtree: true, childList: true });

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getJobData') {
    const jobData = extractJobData();
    sendResponse(jobData);
  }
});

// Extract job data from current page
function extractJobData() {
  try {
    const title = document.querySelector('.job-details-jobs-unified-top-card__job-title')?.textContent.trim() ||
                 document.querySelector('.jobs-unified-top-card__job-title')?.textContent.trim() ||
                 document.querySelector('h1')?.textContent.trim();
    
    const company = document.querySelector('.job-details-jobs-unified-top-card__company-name')?.textContent.trim() ||
                   document.querySelector('.jobs-unified-top-card__company-name')?.textContent.trim();
    
    const location = document.querySelector('.job-details-jobs-unified-top-card__bullet')?.textContent.trim() ||
                    document.querySelector('.jobs-unified-top-card__bullet')?.textContent.trim();
    
    const description = document.querySelector('.jobs-description__content')?.textContent.trim() ||
                       document.querySelector('.jobs-box__html-content')?.textContent.trim();

    return {
      type: 'job',
      title: title || 'Unknown Title',
      company: company || 'Unknown Company',
      location: location || 'Unknown Location',
      url: window.location.href,
      description: description ? description.substring(0, 500) : ''
    };
  } catch (error) {
    console.error('Error extracting job data:', error);
    return null;
  }
}
