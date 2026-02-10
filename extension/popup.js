// Popup script - handles UI interactions
const API_URL = 'http://localhost:8000';

// DOM elements
const backendStatus = document.getElementById('backend-status');
const pageType = document.getElementById('page-type');
const captureJobBtn = document.getElementById('capture-job');
const findReferrersBtn = document.getElementById('find-referrers');
const generateMessageBtn = document.getElementById('generate-message');
const openDashboardBtn = document.getElementById('open-dashboard');
const jobInfo = document.getElementById('job-info');
const messageBox = document.getElementById('message-box');
const loading = document.getElementById('loading');
const successMsg = document.getElementById('success-msg');
const errorMsg = document.getElementById('error-msg');

let currentJobData = null;

// Check backend status
async function checkBackend() {
  try {
    const response = await fetch(`${API_URL}/health`);
    if (response.ok) {
      backendStatus.textContent = '✅ Connected';
      backendStatus.style.color = '#4caf50';
    } else {
      backendStatus.textContent = '❌ Error';
      backendStatus.style.color = '#f44336';
    }
  } catch (error) {
    backendStatus.textContent = '❌ Offline';
    backendStatus.style.color = '#f44336';
  }
}

// Get current page info
async function getCurrentPageInfo() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (!tab.url.includes('linkedin.com')) {
    pageType.textContent = 'Not LinkedIn';
    disableActions();
    return;
  }

  // Inject content script and get page data
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: extractPageData
    });

    if (results && results[0] && results[0].result) {
      const data = results[0].result;
      
      if (data.type === 'job') {
        pageType.textContent = '💼 Job Page';
        currentJobData = data;
        showJobInfo(data);
        enableActions();
      } else if (data.type === 'profile') {
        pageType.textContent = '👤 Profile Page';
        disableActions();
      } else {
        pageType.textContent = '📄 Other Page';
        disableActions();
      }
    }
  } catch (error) {
    console.error('Error extracting page data:', error);
    pageType.textContent = 'Error';
  }
}

// Function to inject into LinkedIn page
function extractPageData() {
  const url = window.location.href;
  
  // Check if it's a job page
  if (url.includes('/jobs/view/') || url.includes('/jobs/collections/')) {
    try {
      // Extract job details from LinkedIn page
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
      return { type: 'unknown' };
    }
  }
  
  // Check if it's a profile page
  if (url.includes('/in/')) {
    return { type: 'profile' };
  }
  
  return { type: 'unknown' };
}

// Show job info in popup
function showJobInfo(data) {
  document.getElementById('job-title').textContent = data.title;
  document.getElementById('job-company').textContent = data.company;
  document.getElementById('job-location').textContent = data.location;
  jobInfo.classList.add('show');
}

// Enable action buttons
function enableActions() {
  captureJobBtn.disabled = false;
  findReferrersBtn.disabled = false;
  generateMessageBtn.disabled = false;
}

// Disable action buttons
function disableActions() {
  captureJobBtn.disabled = true;
  findReferrersBtn.disabled = true;
  generateMessageBtn.disabled = true;
}

// Show loading
function showLoading() {
  loading.classList.add('show');
  hideMessages();
}

// Hide loading
function hideLoading() {
  loading.classList.remove('show');
}

// Show success message
function showSuccess(message) {
  successMsg.textContent = message;
  successMsg.classList.add('show');
  errorMsg.classList.remove('show');
  setTimeout(() => successMsg.classList.remove('show'), 3000);
}

// Show error message
function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.add('show');
  successMsg.classList.remove('show');
  setTimeout(() => errorMsg.classList.remove('show'), 3000);
}

// Hide messages
function hideMessages() {
  successMsg.classList.remove('show');
  errorMsg.classList.remove('show');
}

// Capture job and save to backend
captureJobBtn.addEventListener('click', async () => {
  if (!currentJobData) return;
  
  showLoading();
  
  try {
    const response = await fetch(`${API_URL}/api/jobs/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: currentJobData.title,
        company: currentJobData.company,
        location: currentJobData.location,
        url: currentJobData.url,
        job_type: 'Remote',
        status: 'saved',
        posted_date: new Date().toISOString()
      })
    });

    if (response.ok) {
      showSuccess('✅ Job saved successfully!');
    } else {
      showError('❌ Failed to save job');
    }
  } catch (error) {
    showError('❌ Error: ' + error.message);
  } finally {
    hideLoading();
  }
});

// Find referrers
findReferrersBtn.addEventListener('click', async () => {
  if (!currentJobData) return;
  
  showLoading();
  
  try {
    const response = await fetch(`${API_URL}/api/connections/?company=${encodeURIComponent(currentJobData.company)}`);
    
    if (response.ok) {
      const connections = await response.json();
      if (connections.length > 0) {
        showSuccess(`✅ Found ${connections.length} connection(s) at ${currentJobData.company}!`);
      } else {
        showError(`No connections found at ${currentJobData.company}`);
      }
    } else {
      showError('❌ Failed to search connections');
    }
  } catch (error) {
    showError('❌ Error: ' + error.message);
  } finally {
    hideLoading();
  }
});

// Generate message
generateMessageBtn.addEventListener('click', async () => {
  if (!currentJobData) return;
  
  showLoading();
  
  try {
    const response = await fetch(`${API_URL}/api/templates/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        template_type: 'warm_referral',
        variables: {
          name: 'Connection',
          company: currentJobData.company,
          job_title: currentJobData.title,
          your_name: 'You'
        }
      })
    });

    if (response.ok) {
      const data = await response.json();
      messageBox.textContent = data.message;
      messageBox.classList.add('show');
      
      // Copy to clipboard
      navigator.clipboard.writeText(data.message);
      showSuccess('✅ Message generated and copied to clipboard!');
    } else {
      showError('❌ Failed to generate message');
    }
  } catch (error) {
    showError('❌ Error: ' + error.message);
  } finally {
    hideLoading();
  }
});

// Open dashboard
openDashboardBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'http://localhost:3000' });
});

// Initialize
checkBackend();
getCurrentPageInfo();
