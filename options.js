// Options page script for managing settings

document.addEventListener('DOMContentLoaded', () => {
  loadSavedData();
  setupEventListeners();
  setupTabs();
});

function setupTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;

      // Remove active class from all tabs and contents
      tabButtons.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      // Add active class to clicked tab and corresponding content
      btn.classList.add('active');
      document.getElementById(`${targetTab}Tab`).classList.add('active');
    });
  });
}

function setupEventListeners() {
  document.getElementById('saveBtn').addEventListener('click', saveAllData);
  document.getElementById('clearBtn').addEventListener('click', clearAllData);
  document.getElementById('uploadBtn').addEventListener('click', () => {
    document.getElementById('resumeFile').click();
  });
  document.getElementById('resumeFile').addEventListener('change', handleFileUpload);
}

async function loadSavedData() {
  try {
    // Load resume data
    const resumeData = await getResumeData();
    if (resumeData) {
      if (resumeData.fullName) document.getElementById('fullName').value = resumeData.fullName;
      if (resumeData.firstName) document.getElementById('firstName').value = resumeData.firstName;
      if (resumeData.lastName) document.getElementById('lastName').value = resumeData.lastName;
      if (resumeData.email) document.getElementById('email').value = resumeData.email;
      if (resumeData.phone) document.getElementById('phone').value = resumeData.phone;
      if (resumeData.address) document.getElementById('address').value = resumeData.address;
      if (resumeData.city) document.getElementById('city').value = resumeData.city;
      if (resumeData.state) document.getElementById('state').value = resumeData.state;
      if (resumeData.zipCode) document.getElementById('zipCode').value = resumeData.zipCode;
      if (resumeData.country) document.getElementById('country').value = resumeData.country;
      if (resumeData.linkedin) document.getElementById('linkedin').value = resumeData.linkedin;
      if (resumeData.github) document.getElementById('github').value = resumeData.github;
      if (resumeData.portfolio) document.getElementById('portfolio').value = resumeData.portfolio;
      if (resumeData.pronouns) document.getElementById('pronouns').value = resumeData.pronouns;
      if (resumeData.education) document.getElementById('education').value = resumeData.education;
      if (resumeData.certifications) document.getElementById('certifications').value = resumeData.certifications;
      if (resumeData.fileName) {
        document.getElementById('fileName').textContent = resumeData.fileName;
      }
    }

    // Load settings
    const settings = await getSettings();
    if (settings) {
      if (settings.workAuthorization) {
        document.getElementById('workAuthorization').value = settings.workAuthorization;
      }
      if (settings.relocation) {
        document.getElementById('relocation').value = settings.relocation;
      }
      if (settings.relocationCities) {
        document.getElementById('relocationCities').value = settings.relocationCities;
      }
      if (settings.travel) {
        document.getElementById('travel').value = settings.travel;
      }
      if (settings.yearsOfExperience) {
        document.getElementById('yearsOfExperience').value = settings.yearsOfExperience;
      }
      if (settings.salary) {
        document.getElementById('salary').value = settings.salary;
      }
      if (settings.noticePeriod) {
        document.getElementById('noticePeriod').value = settings.noticePeriod;
      }
      if (settings.acknowledgment !== undefined) {
        document.getElementById('acknowledgment').checked = settings.acknowledgment;
      }
      if (settings.gender) {
        document.getElementById('gender').value = settings.gender;
      }
      if (settings.ethnicity) {
        document.getElementById('ethnicity').value = settings.ethnicity;
      }
      if (settings.veteranStatus) {
        document.getElementById('veteranStatus').value = settings.veteranStatus;
      }
      if (settings.disability) {
        document.getElementById('disability').value = settings.disability;
      }
      if (settings.geminiApiKey) {
        document.getElementById('geminiApiKey').value = settings.geminiApiKey;
      }
      if (settings.useAI !== undefined) {
        document.getElementById('useAI').checked = settings.useAI;
      }
    }

    // Load auto-fill setting
    chrome.storage.sync.get(['autoFill'], (result) => {
      if (result.autoFill !== undefined) {
        document.getElementById('autoFill').checked = result.autoFill;
      }
    });
  } catch (error) {
    console.error('Error loading saved data:', error);
  }
}

async function getResumeData() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'getResumeData' }, (response) => {
      resolve(response?.data || {});
    });
  });
}

async function getSettings() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'getSettings' }, (response) => {
      resolve(response?.data || {});
    });
  });
}

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (file) {
    // Increased limit to 8MB since we're using local storage (10MB per item limit)
    if (file.size > 8 * 1024 * 1024) {
      showStatus('File size exceeds 8MB limit', 'error');
      return;
    }
    
    document.getElementById('fileName').textContent = file.name;
    
    // Read file as base64 for storage
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target.result;
      // Store file data (base64), name, type, and size
      const resumeData = await getResumeData();
      resumeData.resumeFileData = base64Data;
      resumeData.resumeFileName = file.name;
      resumeData.resumeFileType = file.type;
      resumeData.resumeFileSize = file.size;
      resumeData.fileName = file.name; // Keep for backward compatibility
      
      // Save immediately
      chrome.runtime.sendMessage({ action: 'saveResumeData', data: resumeData }, (response) => {
        if (response?.success) {
          showStatus('Resume file saved', 'success');
        }
      });
    };
    reader.onerror = () => {
      showStatus('Error reading file', 'error');
    };
    reader.readAsDataURL(file);
  }
}

async function saveAllData() {
  try {
    // Get existing resume data to preserve file data
    const existingData = await getResumeData();
    
    // Collect resume data
    const resumeData = {
      fullName: document.getElementById('fullName').value.trim(),
      firstName: document.getElementById('firstName').value.trim(),
      lastName: document.getElementById('lastName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      address: document.getElementById('address').value.trim(),
      city: document.getElementById('city').value.trim(),
      state: document.getElementById('state').value.trim(),
      zipCode: document.getElementById('zipCode').value.trim(),
      country: document.getElementById('country').value.trim(),
      linkedin: document.getElementById('linkedin').value.trim(),
      github: document.getElementById('github').value.trim(),
      portfolio: document.getElementById('portfolio').value.trim(),
      pronouns: document.getElementById('pronouns').value.trim(),
      education: document.getElementById('education').value.trim(),
      certifications: document.getElementById('certifications').value.trim()
    };

    // Preserve file data if it exists (file data stored separately in local storage)
    if (existingData.resumeFileData) {
      resumeData.resumeFileData = existingData.resumeFileData;
      resumeData.resumeFileName = existingData.resumeFileName || existingData.fileName;
      resumeData.resumeFileType = existingData.resumeFileType;
      resumeData.resumeFileSize = existingData.resumeFileSize;
    }

    // Get file name if a new file was selected or preserve existing
    const fileInput = document.getElementById('resumeFile');
    if (fileInput.files.length > 0) {
      resumeData.fileName = fileInput.files[0].name;
      resumeData.resumeFileName = fileInput.files[0].name;
    } else {
      // Keep existing filename if available
      if (existingData.fileName) {
        resumeData.fileName = existingData.fileName;
      }
      if (existingData.resumeFileName) {
        resumeData.resumeFileName = existingData.resumeFileName;
      }
    }

    // Collect settings
    const settings = {
      workAuthorization: document.getElementById('workAuthorization').value,
      relocation: document.getElementById('relocation').value,
      relocationCities: document.getElementById('relocationCities').value.trim(),
      travel: document.getElementById('travel').value,
      yearsOfExperience: document.getElementById('yearsOfExperience').value.trim(),
      salary: document.getElementById('salary').value.trim(),
      noticePeriod: document.getElementById('noticePeriod').value.trim(),
      acknowledgment: document.getElementById('acknowledgment').checked,
      gender: document.getElementById('gender').value,
      ethnicity: document.getElementById('ethnicity').value.trim(),
      veteranStatus: document.getElementById('veteranStatus').value,
      disability: document.getElementById('disability').value,
      geminiApiKey: document.getElementById('geminiApiKey').value.trim(),
      useAI: document.getElementById('useAI').checked
    };

    // Save data
    chrome.runtime.sendMessage({ action: 'saveResumeData', data: resumeData }, (response) => {
      if (response?.success) {
        chrome.runtime.sendMessage({ action: 'saveSettings', data: settings }, (response2) => {
          if (response2?.success) {
            // Save auto-fill setting
            const autoFill = document.getElementById('autoFill').checked;
            chrome.storage.sync.set({ autoFill }, () => {
              showStatus('All changes saved successfully!', 'success');
              
              // Update popup if open
              chrome.runtime.sendMessage({ action: 'dataUpdated' });
            });
          }
        });
      }
    });
  } catch (error) {
    console.error('Error saving data:', error);
    showStatus('Error saving data. Please try again.', 'error');
  }
}

function clearAllData() {
  if (confirm('Are you sure you want to clear all saved data? This action cannot be undone.')) {
    chrome.storage.sync.clear(() => {
      // Reset form
      document.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="number"], select, textarea').forEach(input => {
        input.value = '';
      });
      document.getElementById('fileName').textContent = 'No file selected';
      document.getElementById('autoFill').checked = false;
      
      showStatus('All data cleared successfully', 'success');
    });
  }
}

function showStatus(message, type) {
  const statusEl = document.getElementById('saveStatus');
  statusEl.textContent = message;
  statusEl.className = `save-status ${type}`;
  
  setTimeout(() => {
    statusEl.className = 'save-status';
  }, 3000);
}

