// Background service worker for Chrome extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('Job Application Autofill extension installed');
  
  // Set default settings
  chrome.storage.sync.set({
    autoFill: false,
    resumeData: {},
    settings: {
      workAuthorization: 'Yes',
      relocation: 'Yes',
      travel: '25%',
      noticePeriod: '2 weeks'
    }
  }, () => {
    if (chrome.runtime.lastError) {
      console.error('Error setting defaults:', chrome.runtime.lastError);
    } else {
      console.log('Default settings saved');
    }
  });
});

// Log when service worker starts
console.log('Background service worker started');

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[Job Autofill Background] Message received:', request.action);
  
  if (request.action === 'saveResumeData') {
    const data = request.data;
    
    // Split file data (large) from regular data (small)
    // Store file data in local storage (10MB limit per item)
    // Store metadata in sync storage (100KB limit per item)
    const fileData = {
      resumeFileData: data.resumeFileData,
      resumeFileType: data.resumeFileType,
      resumeFileSize: data.resumeFileSize
    };
    
    const metadata = { ...data };
    delete metadata.resumeFileData;
    delete metadata.resumeFileType;
    delete metadata.resumeFileSize;
    
    // Save metadata in sync storage
    chrome.storage.sync.set({ resumeData: metadata }, (syncError) => {
      if (syncError) {
        console.error('[Job Autofill Background] Error saving resume metadata:', syncError);
        sendResponse({ success: false, error: syncError.message });
        return;
      }
      
      // Save file data in local storage if it exists
      if (fileData.resumeFileData) {
        chrome.storage.local.set({ resumeFileData: fileData }, (localError) => {
          if (localError) {
            console.error('[Job Autofill Background] Error saving resume file data:', localError);
            sendResponse({ success: false, error: localError.message });
          } else {
            console.log('[Job Autofill Background] Resume data saved (metadata + file)');
            sendResponse({ success: true });
          }
        });
      } else {
        // If no file data, clear it from local storage
        chrome.storage.local.remove(['resumeFileData'], () => {
          console.log('[Job Autofill Background] Resume metadata saved (file data cleared)');
          sendResponse({ success: true });
        });
      }
    });
    return true;
  }

  if (request.action === 'getResumeData') {
    // Get both metadata and file data
    chrome.storage.sync.get(['resumeData'], (syncResult) => {
      if (chrome.runtime.lastError) {
        console.error('[Job Autofill Background] Error getting resume metadata:', chrome.runtime.lastError);
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
        return;
      }
      
      const metadata = syncResult.resumeData || {};
      
      // Get file data from local storage
      chrome.storage.local.get(['resumeFileData'], (localResult) => {
        if (chrome.runtime.lastError) {
          console.error('[Job Autofill Background] Error getting resume file data:', chrome.runtime.lastError);
          // Still return metadata even if file data fails
          sendResponse({ success: true, data: metadata });
          return;
        }
        
        // Merge metadata and file data
        const fullData = { ...metadata };
        if (localResult.resumeFileData) {
          fullData.resumeFileData = localResult.resumeFileData.resumeFileData;
          fullData.resumeFileType = localResult.resumeFileData.resumeFileType;
          fullData.resumeFileSize = localResult.resumeFileData.resumeFileSize;
        }
        
        sendResponse({ success: true, data: fullData });
      });
    });
    return true;
  }

  if (request.action === 'saveSettings') {
    chrome.storage.sync.set({ settings: request.data }, () => {
      if (chrome.runtime.lastError) {
        console.error('[Job Autofill Background] Error saving settings:', chrome.runtime.lastError);
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        console.log('[Job Autofill Background] Settings saved');
        sendResponse({ success: true });
      }
    });
    return true;
  }

  if (request.action === 'getSettings') {
    chrome.storage.sync.get(['settings'], (result) => {
      if (chrome.runtime.lastError) {
        console.error('[Job Autofill Background] Error getting settings:', chrome.runtime.lastError);
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, data: result.settings || {} });
      }
    });
    return true;
  }

  if (request.action === 'analyzeFormFields') {
    // Call Ollama API to analyze form fields
    analyzeFormFieldsWithAI(request.fields, request.userData).then(mappings => {
      sendResponse({ success: true, mappings });
    }).catch(error => {
      console.error('[Job Autofill Background] AI analysis error:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true; // Keep channel open for async response
  }
  
  // Unknown action
  console.warn('[Job Autofill Background] Unknown action:', request.action);
  sendResponse({ success: false, error: 'Unknown action' });
  return true;
});

// Analyze form fields using Ollama API
async function analyzeFormFieldsWithAI(formFields, userData) {
  return new Promise((resolve, reject) => {
    chrome.storage.sync.get(['settings'], async (result) => {
      const useAI = result.settings?.useAI !== false; // Default to true

      if (!useAI) {
        reject(new Error('AI disabled'));
        return;
      }

      try {
        // Prepare form fields for analysis
        const fieldsSummary = formFields.map((field, index) => ({
          index,
          type: field.type,
          label: field.label || '',
          placeholder: field.placeholder || '',
          name: field.name || '',
          id: field.id || '',
          currentValue: field.value || ''
        }));

        // Prepare available user data
        const availableData = {
          personal: {
            fullName: userData.fullName,
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            phone: userData.phone
          },
          address: {
            address: userData.address,
            city: userData.city,
            state: userData.state,
            zipCode: userData.zipCode,
            country: userData.country
          },
          online: {
            linkedin: userData.linkedin,
            github: userData.github,
            portfolio: userData.portfolio
          },
          preferences: {
            workAuthorization: userData.workAuthorization,
            relocation: userData.relocation,
            relocationCities: userData.relocationCities,
            travel: userData.travel,
            salary: userData.salary,
            noticePeriod: userData.noticePeriod,
            yearsOfExperience: userData.yearsOfExperience
          },
          other: {
            pronouns: userData.pronouns,
            gender: userData.gender,
            ethnicity: userData.ethnicity,
            veteranStatus: userData.veteranStatus,
            disability: userData.disability,
            certifications: userData.certifications,
            education: userData.education
          }
        };

        // Create prompt for Ollama
        const prompt = `You are analyzing a job application form to map form fields to user data.

FORM FIELDS TO ANALYZE:
${JSON.stringify(fieldsSummary, null, 2)}

AVAILABLE USER DATA:
${JSON.stringify(availableData, null, 2)}

INSTRUCTIONS:
1. For each form field, identify which user data field(s) it should be filled with
2. Consider semantic meaning, not just exact text matches (e.g., "What gender do you identify as?" maps to "gender")
3. For fields with multiple options (radio/checkbox/select), map to the best matching option value
4. Return a JSON object with field index as key and mapping information as value

RESPONSE FORMAT (JSON only, no markdown, no explanation):
{
  "0": {
    "fieldType": "fullName",
    "value": "John Doe",
    "confidence": 0.95
  },
  "2": {
    "fieldType": "email",
    "value": "john@example.com",
    "confidence": 0.98
  },
  "5": {
    "fieldType": "gender",
    "value": "Male",
    "confidence": 0.9,
    "note": "Matching 'What gender do you identify as?' to 'gender: Male'"
  }
}

Only include fields that can be confidently mapped. Confidence should be between 0 and 1.`;

        const url = 'http://127.0.0.1:11434/api/chat';
        
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            "model": "gemma3n-2b",
            "messages": [
              { "role": "user", "content": prompt }
            ],
            "stream": false,
            "options": {
              "num_ctx": 2048,
              "temperature": 0.7
            }
          }
          )
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`API error: ${response.status} - ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        // Ollama API returns response in message.content format
        const text = data.message?.content || '';
        
        // Extract JSON from response (remove markdown code blocks if present)
        let jsonText = text.trim();
        if (jsonText.startsWith('```')) {
          jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        }
        
        const mappings = JSON.parse(jsonText);
        console.log('[Job Autofill Background] AI analysis complete:', mappings);
        resolve(mappings);

      } catch (error) {
        console.error('[Job Autofill Background] Error calling Ollama API:', error);
        reject(error);
      }
    });
  });
}

