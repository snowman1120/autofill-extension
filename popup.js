// Popup script for managing autofill functionality

document.addEventListener('DOMContentLoaded', async () => {
  console.log('[Job Autofill] Popup loaded');
  
  try {
    // Load saved data
    const resumeData = await getResumeData();
    const settings = await getSettings();
    
    console.log('[Job Autofill] Loaded resume data:', resumeData);
    console.log('[Job Autofill] Loaded settings:', settings);
    
    // Update UI
    updateResumeDisplay(resumeData);
    updateProgress(resumeData, settings);
    updateRequiredFields(resumeData, settings);

    // Event listeners
    document.getElementById('autofillBtn').addEventListener('click', handleAutofill);
    document.getElementById('changeResumeBtn').addEventListener('click', openOptions);
    document.getElementById('settingsBtn').addEventListener('click', openOptions);
    document.getElementById('creditsInfo').addEventListener('click', openOptions);
  } catch (error) {
    console.error('[Job Autofill] Error loading popup:', error);
  }
});

async function getResumeData() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'getResumeData' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('[Job Autofill] Error getting resume data:', chrome.runtime.lastError);
        resolve({});
      } else {
        resolve(response?.data || {});
      }
    });
  });
}

async function getSettings() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'getSettings' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('[Job Autofill] Error getting settings:', chrome.runtime.lastError);
        resolve({});
      } else {
        resolve(response?.data || {});
      }
    });
  });
}

function updateResumeDisplay(resumeData) {
  const resumeNameEl = document.getElementById('resumeName');
  if (resumeData.fileName) {
    resumeNameEl.textContent = resumeData.fileName;
  } else {
    resumeNameEl.textContent = 'No resume uploaded';
  }
}

function updateProgress(resumeData, settings) {
  const requiredFields = [
    'fullName',
    'email',
    'phone',
    'address',
    'city',
    'state',
    'zipCode',
    'resume',
    'workAuthorization',
    'relocation',
    'travel'
  ];

  let filledCount = 0;
  requiredFields.forEach(field => {
    if (field === 'resume' && resumeData.fileName) {
      filledCount++;
    } else if (resumeData[field] || settings[field]) {
      filledCount++;
    }
  });

  const totalFields = requiredFields.length;
  const percentage = totalFields > 0 ? Math.round((filledCount / totalFields) * 100) : 0;

  document.getElementById('progressText').textContent = 
    `${filledCount} out of ${totalFields} required fields filled`;
  document.getElementById('progressPercent').textContent = `${percentage}%`;
  document.getElementById('progressFill').style.width = `${percentage}%`;
}

function updateRequiredFields(resumeData, settings) {
  const fieldsList = document.getElementById('requiredFields');
  const fields = [
    { key: 'resume', label: 'Resume/CV', value: resumeData.fileName },
    { key: 'fullName', label: 'Full name', value: resumeData.fullName },
    { key: 'email', label: 'Email', value: resumeData.email },
    { key: 'phone', label: 'Phone', value: resumeData.phone },
    { key: 'address', label: 'Address', value: resumeData.address },
    { key: 'city', label: 'City', value: resumeData.city },
    { key: 'state', label: 'State', value: resumeData.state },
    { key: 'zipCode', label: 'Zip Code', value: resumeData.zipCode },
    { key: 'workAuthorization', label: 'Work Authorization', value: settings.workAuthorization },
    { key: 'relocation', label: 'Willing to relocate', value: settings.relocation },
    { key: 'travel', label: '% of travel', value: settings.travel }
  ];

  fieldsList.innerHTML = fields.map(field => {
    const isComplete = !!field.value;
    return `
      <div class="field-item ${!isComplete ? 'incomplete' : ''}">
        <span class="checkmark">${isComplete ? '✓' : '○'}</span>
        <span>${field.label}</span>
      </div>
    `;
  }).join('');
}

async function handleAutofill() {
  const btn = document.getElementById('autofillBtn');
  btn.disabled = true;
  btn.textContent = 'Filling...';

  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Get resume data and settings
    const resumeData = await getResumeData();
    const settings = await getSettings();
    
    // Merge data (resume file data will be retrieved in content script)
    const formData = { ...resumeData, ...settings };

    // Send message to content script
    chrome.tabs.sendMessage(tab.id, {
      action: 'fillForm',
      data: formData
    }, (response) => {
      if (response?.success) {
        btn.textContent = 'Autofilled!';
        btn.style.background = '#2196F3';
        
        // Show notification
        chrome.runtime.sendMessage({
          action: 'showNotification',
          message: `Successfully filled ${response.result.filled} fields`
        });

        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = 'Autofill';
          btn.style.background = '#4CAF50';
        }, 2000);
      } else {
        btn.textContent = 'Error - Try Again';
        btn.style.background = '#f44336';
        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = 'Autofill';
          btn.style.background = '#4CAF50';
        }, 2000);
      }
    });
  } catch (error) {
    console.error('Error during autofill:', error);
    btn.disabled = false;
    btn.textContent = 'Autofill';
  }
}

function openOptions() {
  chrome.runtime.openOptionsPage();
}

