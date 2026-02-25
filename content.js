// Content script for detecting and filling job application forms

(function() {
  'use strict';
  
  // Debug: Log when content script loads
  console.log('[Job Autofill] Content script loaded on:', window.location.href);

  // Field mapping patterns for common job application form fields
  const FIELD_PATTERNS = {
    firstName: [
      /first[\s_-]?name/i,
      /fname/i,
      /given[\s_-]?name/i,
      /forename/i,
      /firstname/i
    ],
    lastName: [
      /last[\s_-]?name/i,
      /lname/i,
      /surname/i,
      /family[\s_-]?name/i,
      /lastname/i
    ],
    fullName: [
      /full[\s_-]?name/i,
      /name/i,
      /applicant[\s_-]?name/i,
      /candidate[\s_-]?name/i
    ],
    email: [
      /e[\s_-]?mail/i,
      /email[\s_-]?address/i,
      /contact[\s_-]?email/i
    ],
    phone: [
      /phone/i,
      /telephone/i,
      /mobile/i,
      /cell[\s_-]?phone/i,
      /contact[\s_-]?number/i,
      /phone[\s_-]?number/i
    ],
    address: [
      /address/i,
      /street[\s_-]?address/i,
      /home[\s_-]?address/i,
      /mailing[\s_-]?address/i,
      /primary[\s_-]?residence[\s_-]?address/i,
      /residence[\s_-]?address/i
    ],
    city: [
      /city/i,
      /town/i,
      /currently[\s_-]?reside/i,
      /where[\s_-]?do[\s_-]?you[\s_-]?currently[\s_-]?reside/i,
      /reside/i
    ],
    state: [
      /state/i,
      /province/i,
      /region/i
    ],
    zipCode: [
      /zip/i,
      /postal[\s_-]?code/i,
      /postcode/i,
      /zip[\s_-]?code/i
    ],
    country: [
      /country/i
    ],
    linkedin: [
      /linkedin/i,
      /linked[\s_-]?in/i,
      /linkedin[\s_-]?url/i,
      /linkedin[\s_-]?profile/i
    ],
    github: [
      /github/i,
      /git[\s_-]?hub/i,
      /github[\s_-]?url/i,
      /github[\s_-]?profile/i
    ],
    portfolio: [
      /portfolio/i,
      /website/i,
      /personal[\s_-]?website/i,
      /portfolio[\s_-]?url/i
    ],
    resume: [
      /resume/i,
      /cv/i,
      /curriculum[\s_-]?vitae/i,
      /upload[\s_-]?resume/i,
      /attach[\s_-]?resume/i
    ],
    coverLetter: [
      /cover[\s_-]?letter/i,
      /coverletter/i,
      /letter/i
    ],
    workAuthorization: [
      /work[\s_-]?authorization/i,
      /work[\s_-]?authorization[\s_-]?status/i,
      /authorized[\s_-]?to[\s_-]?work/i,
      /work[\s_-]?permit/i,
      /eligibility/i,
      /sponsorship/i,
      /us[\s_-]?citizen/i,
      /green[\s_-]?card/i,
      /visa[\s_-]?status/i
    ],
    relocation: [
      /relocate/i,
      /relocation/i,
      /willing[\s_-]?to[\s_-]?relocate/i,
      /open[\s_-]?to[\s_-]?relocation/i,
      /are[\s_-]?you[\s_-]?willing[\s_-]?to[\s_-]?relocate/i
    ],
    travel: [
      /travel/i,
      /%[\s_-]?of[\s_-]?travel/i,
      /what[\s_-]?%[\s_-]?of[\s_-]?travel/i,
      /willing[\s_-]?to[\s_-]?travel/i,
      /open[\s_-]?to[\s_-]?travel/i,
      /%[\s_-]?of[\s_-]?travel[\s_-]?are[\s_-]?you[\s_-]?open/i
    ],
    salary: [
      /salary/i,
      /expected[\s_-]?salary/i,
      /compensation/i,
      /pay[\s_-]?expectation/i
    ],
    noticePeriod: [
      /notice/i,
      /notice[\s_-]?period/i,
      /availability/i,
      /when[\s_-]?can[\s_-]?you[\s_-]?start/i
    ],
    yearsOfExperience: [
      /years[\s_-]?of[\s_-]?experience/i,
      /experience[\s_-]?years/i,
      /yoe/i
    ],
    pronouns: [
      /pronouns?/i,
      /pronoun/i
    ],
    certifications: [
      /certification/i,
      /certificate/i,
      /industry[\s_-]?related[\s_-]?certification/i,
      /professional[\s_-]?certification/i,
      /licenses?/i
    ],
    education: [
      /education/i,
      /post[\s_-]?secondary[\s_-]?education/i,
      /educational/i,
      /degree/i,
      /college/i,
      /university/i,
      /school/i,
      /academic/i
    ],
    acknowledgment: [
      /acknowledge/i,
      /i[\s_-]?acknowledge/i,
      /accept/i,
      /agree/i,
      /consent/i,
      /terms/i,
      /policy/i
    ],
    ethnicity: [
      /ethnicity/i,
      /race/i,
      /ethnic/i,
      /identify[\s_-]?my[\s_-]?ethnicity/i,
      /racial/i
    ],
    gender: [
      /gender/i,
      /what[\s_-]?gender/i,
      /gender[\s_-]?identity/i,
      /identify[\s_-]?as/i,
      /what[\s_-]?gender[\s_-]?do[\s_-]?you[\s_-]?identify/i,
      /how[\s_-]?do[\s_-]?you[\s_-]?identify/i,
      /sex/i
    ],
    veteranStatus: [
      /veteran/i,
      /veteran[\s_-]?status/i,
      /protected[\s_-]?veteran/i,
      /military/i
    ],
    disability: [
      /disability/i,
      /self[\s_-]?identification[\s_-]?of[\s_-]?disability/i,
      /have[\s_-]?a[\s_-]?disability/i,
      /history[\s_-]?of[\s_-]?disability/i
    ]
  };

  // Semantic keywords for each field type - helps match even when labels differ
  const SEMANTIC_KEYWORDS = {
    gender: ['gender', 'identify', 'sex', 'male', 'female', 'non-binary', 'man', 'woman'],
    ethnicity: ['ethnicity', 'ethnic', 'race', 'racial', 'origin', 'background', 'heritage'],
    veteranStatus: ['veteran', 'military', 'armed', 'forces', 'service', 'protected'],
    disability: ['disability', 'disabled', 'handicap', 'accommodation', 'ada'],
    pronouns: ['pronoun', 'pronouns', 'he', 'she', 'they', 'ze', 'hir'],
    workAuthorization: ['work', 'authorization', 'authorized', 'citizen', 'visa', 'green', 'card', 'sponsorship', 'permit'],
    relocation: ['relocate', 'relocation', 'move', 'willing', 'open'],
    travel: ['travel', 'travelling', 'percentage', '%', 'percent'],
    salary: ['salary', 'compensation', 'pay', 'wage', 'expected', 'income'],
    certifications: ['certification', 'certificate', 'license', 'certified', 'credential'],
    education: ['education', 'degree', 'college', 'university', 'school', 'academic', 'graduate'],
    address: ['address', 'street', 'residence', 'home', 'mailing', 'location'],
    city: ['city', 'town', 'reside', 'live', 'location'],
    phone: ['phone', 'telephone', 'mobile', 'cell', 'contact', 'number'],
    email: ['email', 'e-mail', 'mail', 'contact']
  };

  // Normalize text for semantic matching (remove question words, common words, punctuation)
  function normalizeText(text) {
    if (!text) return '';
    const commonWords = ['what', 'do', 'you', 'your', 'as', 'are', 'where', 'when', 'how', 'which', 'who', 'why', 'the', 'a', 'an', 'is', 'i', 'we', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'be', 'have', 'has', 'had'];
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Replace punctuation with space
      .split(/\s+/)
      .filter(word => word.length > 0 && !commonWords.includes(word))
      .join(' ');
  }

  // Extract keywords from text
  function extractKeywords(text) {
    const normalized = normalizeText(text);
    return normalized.split(/\s+/).filter(word => word.length > 2); // Filter out very short words
  }

  // Calculate semantic similarity score (0-1) based on keyword overlap
  function calculateSemanticScore(text1, text2, fieldType) {
    const keywords1 = extractKeywords(text1);
    const keywords2 = extractKeywords(text2);
    
    // Get semantic keywords for this field type
    const semanticKeywords = SEMANTIC_KEYWORDS[fieldType] || [];
    
    // Count matching keywords
    let matches = 0;
    let totalKeywords = Math.max(keywords1.length, keywords2.length, 1);
    
    // Check direct keyword matches
    for (const kw1 of keywords1) {
      if (keywords2.some(kw2 => kw1.includes(kw2) || kw2.includes(kw1))) {
        matches += 2; // Direct match is worth more
      }
    }
    
    // Check semantic keyword matches
    for (const semantic of semanticKeywords) {
      if (text1.toLowerCase().includes(semantic) && text2.toLowerCase().includes(semantic)) {
        matches += 3; // Semantic keyword match is worth even more
      } else if (text1.toLowerCase().includes(semantic) || text2.toLowerCase().includes(semantic)) {
        matches += 1.5; // One side has semantic keyword
      }
    }
    
    return matches / totalKeywords;
  }

  // Helper function to check if text matches any pattern (enhanced with semantic matching)
  function matchesPattern(text, patterns, fieldType = null) {
    if (!text) return false;
    
    // First try exact pattern matching (faster, more reliable)
    const exactMatch = patterns.some(pattern => pattern.test(text));
    if (exactMatch) return true;
    
    // If no exact match and fieldType provided, try semantic matching
    if (fieldType && SEMANTIC_KEYWORDS[fieldType]) {
      // Check if text contains semantic keywords for this field type
      const textLower = text.toLowerCase();
      const hasSemanticKeywords = SEMANTIC_KEYWORDS[fieldType].some(keyword => 
        textLower.includes(keyword)
      );
      
      // Also try matching against pattern text itself
      if (hasSemanticKeywords) {
        const patternText = patterns.map(p => p.source.replace(/[^\w\s]/g, ' ')).join(' ');
        const score = calculateSemanticScore(text, patternText, fieldType);
        // Threshold for semantic match (adjustable - higher = more strict)
        return score > 0.3; // 30% keyword overlap threshold
      }
    }
    
    return false;
  }

  // Find input fields by various attributes
  function findField(fieldType, patterns) {
    // For file inputs, search specifically
    if (fieldType === 'resume') {
      const fileInputs = document.querySelectorAll('input[type="file"]');
      for (const input of fileInputs) {
        // Get label from associated label element
        const labelElement = input.labels?.[0];
        const label = labelElement?.textContent || '';
        
        // Get label from parent element
        const parent = input.parentElement;
        const parentText = parent?.textContent || '';
        
        // Get label from previous sibling
        const prevSibling = input.previousElementSibling;
        const prevSiblingText = prevSibling?.textContent || '';
        
        // Get label from next sibling
        const nextSibling = input.nextElementSibling;
        const nextSiblingText = nextSibling?.textContent || '';
        
        // Get other attributes
        const placeholder = input.placeholder || '';
        const name = input.name || '';
        const id = input.id || '';
        const ariaLabel = input.getAttribute('aria-label') || '';
        const accept = input.getAttribute('accept') || '';
        const title = input.getAttribute('title') || '';
        const className = input.className || '';
        
        // Combine all text for pattern matching
        const text = `${label} ${parentText} ${prevSiblingText} ${nextSiblingText} ${placeholder} ${name} ${id} ${ariaLabel} ${accept} ${title} ${className}`.trim();

        if (matchesPattern(text, patterns, fieldType)) {
          console.log('[Job Autofill] Found resume file input:', {
            name,
            id,
            label,
            text: text.substring(0, 100)
          });
          return input;
        }
      }
      console.log('[Job Autofill] No resume file input found matching patterns');
    }

    const selectors = [
      'input[type="text"]',
      'input[type="email"]',
      'input[type="tel"]',
      'input[type="number"]',
      'input[type="file"]',
      'textarea',
      'select'
    ];

    const allInputs = document.querySelectorAll(selectors.join(', '));
    
    for (const input of allInputs) {
      const label = input.labels?.[0]?.textContent || '';
      const placeholder = input.placeholder || '';
      const name = input.name || '';
      const id = input.id || '';
      const ariaLabel = input.getAttribute('aria-label') || '';
      const text = `${label} ${placeholder} ${name} ${id} ${ariaLabel}`;

      if (matchesPattern(text, patterns, fieldType)) {
        return input;
      }
    }

    return null;
  }

  // Fill a field with a value
  function fillField(field, value) {
    if (!field || !value) return false;

    try {
      // Set value
      field.value = value;
      
      // Trigger events to ensure form validation works
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
      field.dispatchEvent(new Event('blur', { bubbles: true }));
      
      // For React and other frameworks
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      if (nativeInputValueSetter) {
        nativeInputValueSetter.call(field, value);
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }

      return true;
    } catch (error) {
      console.error('Error filling field:', error);
      return false;
    }
  }

  // Fill select/dropdown fields
  function fillSelect(select, value) {
    if (!select || !value) return false;

    try {
      // Try exact match first
      for (const option of select.options) {
        if (option.text.trim().toLowerCase() === value.toLowerCase() ||
            option.value.toLowerCase() === value.toLowerCase()) {
          select.value = option.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          return true;
        }
      }

      // Try partial match
      for (const option of select.options) {
        if (option.text.toLowerCase().includes(value.toLowerCase()) ||
            option.value.toLowerCase().includes(value.toLowerCase())) {
          select.value = option.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          return true;
        }
      }

      return false;
    } catch (error) {
      console.error('Error filling select:', error);
      return false;
    }
  }

  // Handle checkbox/radio buttons
  function fillCheckbox(field, shouldCheck) {
    if (!field) return false;
    if (field.type !== 'checkbox' && field.type !== 'radio') return false;

    try {
      if (shouldCheck && !field.checked) {
        field.click();
        field.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (!shouldCheck && field.checked) {
        field.click();
        field.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return true;
    } catch (error) {
      console.error('Error filling checkbox:', error);
      return false;
    }
  }

  // Handle file uploads (resume)
  function fillFileUpload(field, fileData) {
    if (!field || field.type !== 'file' || !fileData) {
      console.log('[Job Autofill] fillFileUpload: Invalid parameters', {
        hasField: !!field,
        fieldType: field?.type,
        hasFileData: !!fileData
      });
      return false;
    }

    try {
      // Convert base64 data URL to File object
      const base64Data = fileData.resumeFileData || fileData;
      if (!base64Data) {
        console.error('[Job Autofill] No base64 data found in fileData');
        return false;
      }

      // Extract base64 string and mime type from data URL
      const base64Match = base64Data.match(/^data:(.*?);base64,(.*)$/);
      if (!base64Match) {
        console.error('[Job Autofill] Invalid base64 data format');
        return false;
      }

      const mimeType = base64Match[1] || fileData.resumeFileType || 'application/pdf';
      const base64String = base64Match[2];
      
      // Convert base64 to binary
      const binaryString = atob(base64String);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      // Create File object
      const fileName = fileData.resumeFileName || fileData.fileName || 'resume.pdf';
      const file = new File([bytes], fileName, { type: mimeType });

      console.log('[Job Autofill] Created File object:', {
        name: fileName,
        type: mimeType,
        size: file.size
      });

      // Use DataTransfer to set the file
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      field.files = dataTransfer.files;
      
      // Verify file was set
      if (field.files.length === 0) {
        console.error('[Job Autofill] Failed to set files on input field');
        return false;
      }
      
      // Trigger events to ensure form validation works
      field.dispatchEvent(new Event('change', { bubbles: true }));
      field.dispatchEvent(new Event('input', { bubbles: true }));
      
      // Also try focus/blur to trigger validation
      field.focus();
      field.blur();
      
      console.log('[Job Autofill] File attached successfully:', {
        fileName,
        fileSize: field.files[0].size,
        fileType: field.files[0].type
      });
      return true;
    } catch (error) {
      console.error('[Job Autofill] Error uploading file:', error);
      return false;
    }
  }

  // Fill form using AI analysis
  async function fillFormWithAI(data) {
    // First, scan all form fields
    const allInputs = document.querySelectorAll('input, textarea, select');
    const fields = [];
    
    allInputs.forEach((input, index) => {
      const label = input.labels?.[0]?.textContent || '';
      const placeholder = input.placeholder || '';
      const name = input.name || '';
      const id = input.id || '';
      const ariaLabel = input.getAttribute('aria-label') || '';
      
      // For radio/checkbox groups, get parent text
      let parentText = '';
      if (input.type === 'radio' || input.type === 'checkbox') {
        const parent = input.closest('fieldset, div, form, label');
        if (parent) {
          parentText = parent.textContent || '';
        }
      }
      
      fields.push({
        index,
        type: input.type || input.tagName.toLowerCase(),
        label: label.trim(),
        placeholder: placeholder.trim(),
        name: name.trim(),
        id: id.trim(),
        ariaLabel: ariaLabel.trim(),
        parentText: parentText.substring(0, 200).trim(), // Limit length
        value: input.value || '',
        options: input.tagName === 'SELECT' ? Array.from(input.options).map(opt => ({
          value: opt.value,
          text: opt.text
        })) : undefined
      });
    });

    console.log('[Job Autofill] Sending', fields.length, 'fields to AI for analysis...');
    
    // Call background script to analyze with AI
    const response = await new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({
        action: 'analyzeFormFields',
        fields: fields,
        userData: data
      }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else if (response?.success) {
          resolve(response.mappings);
        } else {
          reject(new Error(response?.error || 'AI analysis failed'));
        }
      });
    });

    // Apply AI mappings to fill form
    let filledCount = 0;
    let totalFields = Object.keys(response).length;

    for (const [fieldIndex, mapping] of Object.entries(response)) {
      const fieldInfo = fields[parseInt(fieldIndex)];
      if (!fieldInfo) continue;

      const input = allInputs[parseInt(fieldIndex)];
      if (!input) continue;

      try {
        const value = mapping.value;
        const fieldType = mapping.fieldType;
        const confidence = mapping.confidence || 0;

        if (confidence < 0.5) {
          console.log(`[Job Autofill] Skipping field ${fieldIndex} (low confidence: ${confidence})`);
          continue;
        }

        if (input.tagName === 'SELECT') {
          if (fillSelect(input, value)) {
            filledCount++;
            console.log(`[Job Autofill] AI filled select field: ${fieldInfo.label || fieldInfo.name} = ${value}`);
          }
        } else if (input.type === 'checkbox' || input.type === 'radio') {
          // For checkboxes/radios, check if the value matches
          const inputValue = (input.value || '').toLowerCase();
          const valueLower = (value || '').toLowerCase();
          const labelLower = (input.labels?.[0]?.textContent || '').toLowerCase();
          
          const matches = inputValue === valueLower || 
                         inputValue.includes(valueLower) || 
                         valueLower.includes(inputValue) ||
                         labelLower.includes(valueLower) ||
                         valueLower.includes(labelLower.split('/')[0]);
          
          if (matches && fillCheckbox(input, true)) {
            filledCount++;
            console.log(`[Job Autofill] AI filled checkbox/radio: ${fieldInfo.label || fieldInfo.name} = ${value}`);
          }
        } else if (input.type === 'file' && fieldType === 'resume') {
          if (data.resumeFileData && fillFileUpload(input, data)) {
            filledCount++;
            console.log(`[Job Autofill] AI filled file upload: ${fieldInfo.label || fieldInfo.name}`);
          }
        } else {
          // Regular text/email/tel/etc input
          if (fillField(input, value)) {
            filledCount++;
            console.log(`[Job Autofill] AI filled field: ${fieldInfo.label || fieldInfo.name} = ${value}`);
          }
        }
      } catch (error) {
        console.error(`[Job Autofill] Error filling field ${fieldIndex}:`, error);
      }
    }

    return { filled: filledCount, total: totalFields };
  }

  // Main function to fill form (pattern matching method)
  async function fillForm(data) {
    if (!data) return { filled: 0, total: 0 };

    let filledCount = 0;
    let totalFields = 0;

    // Handle pronouns separately (multiple checkboxes/radios)
    if (data.pronouns) {
      totalFields++;
      const pronounValue = data.pronouns;
      // Find all checkbox/radio fields related to pronouns
      const allInputs = document.querySelectorAll('input[type="checkbox"], input[type="radio"]');
      let pronounMatched = false;
      
      for (const field of allInputs) {
        const label = (field.labels?.[0]?.textContent || field.parentElement?.textContent || '').toLowerCase();
        const fieldValue = (field.value || '').toLowerCase();
        const name = (field.name || '').toLowerCase();
        const id = (field.id || '').toLowerCase();
        
        // Check if this field is related to pronouns
        if (/pronoun/i.test(`${label} ${fieldValue} ${name} ${id}`)) {
          const pronounLower = pronounValue.toLowerCase().trim();
          const pronounParts = pronounLower.split('/').map(p => p.trim());
          const fieldText = `${label} ${fieldValue}`.toLowerCase();
          
          // Check if this field matches the pronoun
          const matches = pronounParts.some(part => {
            if (!part) return false;
            return fieldText.includes(part) || part.includes(fieldText.split('/')[0]);
          }) || fieldText.includes(pronounLower) || pronounLower.includes(fieldText.split('/')[0]);
          
          if (matches && !field.checked) {
            console.log('[Job Autofill] Matching pronoun field found:', label || fieldValue, 'for pronoun:', pronounValue);
            if (fillCheckbox(field, true)) {
              filledCount++;
              pronounMatched = true;
            }
          }
        }
      }
      
      if (!pronounMatched) {
        console.log('[Job Autofill] No matching pronoun field found for:', pronounValue);
      }
    }

    // Handle ethnicity separately (multiple checkboxes - "select all that apply")
    if (data.ethnicity) {
      totalFields++;
      const ethnicityValues = Array.isArray(data.ethnicity) ? data.ethnicity : data.ethnicity.split(',').map(e => e.trim());
      const allInputs = document.querySelectorAll('input[type="checkbox"], input[type="radio"]');
      let ethnicityMatched = false;
      
      for (const field of allInputs) {
        const label = (field.labels?.[0]?.textContent || field.parentElement?.textContent || '').toLowerCase();
        const fieldValue = (field.value || '').toLowerCase();
        const name = (field.name || '').toLowerCase();
        const id = (field.id || '').toLowerCase();
        
        // Check if this field is related to ethnicity
        if (/ethnicity|race|ethnic|racial/i.test(`${label} ${fieldValue} ${name} ${id}`)) {
          // Check if this field matches any of the selected ethnicities
          const matches = ethnicityValues.some(ethnicity => {
            const ethnicityLower = ethnicity.toLowerCase().trim();
            const fieldText = `${label} ${fieldValue}`.toLowerCase();
            return fieldText.includes(ethnicityLower) || ethnicityLower.includes(fieldText) ||
                   fieldText.includes(ethnicityLower.split(',')[0]) || ethnicityLower.includes(fieldText.split('/')[0]);
          });
          
          if (matches && !field.checked) {
            console.log('[Job Autofill] Matching ethnicity field found:', label || fieldValue);
            if (fillCheckbox(field, true)) {
              filledCount++;
              ethnicityMatched = true;
            }
          }
        }
      }
      
      if (!ethnicityMatched) {
        console.log('[Job Autofill] No matching ethnicity field found');
      }
    }

    // Handle gender, veteran status, and disability (radio buttons - single selection)
    const radioButtonFields = ['gender', 'veteranStatus', 'disability'];
    for (const fieldType of radioButtonFields) {
      if (data[fieldType]) {
        totalFields++;
        const fieldValue = data[fieldType];
        const patterns = FIELD_PATTERNS[fieldType];
        const allInputs = document.querySelectorAll('input[type="radio"], input[type="checkbox"]');
        let matched = false;
        
        for (const field of allInputs) {
          const label = (field.labels?.[0]?.textContent || field.parentElement?.textContent || '').toLowerCase();
          const inputValue = (field.value || '').toLowerCase();
          const name = (field.name || '').toLowerCase();
          const id = (field.id || '').toLowerCase();
          const text = `${label} ${inputValue} ${name} ${id}`;
          
          // Check if this field matches the pattern (with semantic matching)
          if (matchesPattern(text, patterns, fieldType)) {
            const valueLower = fieldValue.toLowerCase().trim();
            const fieldText = `${label} ${inputValue}`.toLowerCase();
            
            // Check if this field matches the value
            const matches = fieldText.includes(valueLower) || valueLower.includes(fieldText) ||
                           fieldText.includes(valueLower.split(',')[0]) || valueLower.includes(fieldText.split('/')[0]) ||
                           inputValue === valueLower || inputValue.includes(valueLower) || valueLower.includes(inputValue);
            
            if (matches && !field.checked) {
              console.log(`[Job Autofill] Matching ${fieldType} field found:`, label || inputValue, 'for value:', fieldValue);
              if (fillCheckbox(field, true)) {
                filledCount++;
                matched = true;
                break; // Radio buttons - only one selection
              }
            }
          }
        }
        
        if (!matched) {
          console.log(`[Job Autofill] No matching ${fieldType} field found for:`, fieldValue);
        }
      }
    }

    // Fill each field type
    for (const [fieldType, patterns] of Object.entries(FIELD_PATTERNS)) {
      // Skip pronouns, ethnicity, gender, veteranStatus, disability (handled above) and resume (check for resumeFileData)
      if (fieldType === 'pronouns' || fieldType === 'ethnicity' || fieldType === 'gender' || 
          fieldType === 'veteranStatus' || fieldType === 'disability') continue;
      
      if (fieldType === 'resume') {
        if (!data.resumeFileData) continue;
      } else {
        if (!data[fieldType]) continue;
      }

      totalFields++;
      const field = findField(fieldType, patterns);
      
      if (field) {
        if (field.tagName === 'SELECT') {
          if (fillSelect(field, data[fieldType])) {
            filledCount++;
          }
        } else if (field.type === 'checkbox' || field.type === 'radio') {
          // Special handling for acknowledgment checkboxes
          if (fieldType === 'acknowledgment') {
            // For acknowledgment checkboxes, always check them if value is truthy
            if (data[fieldType]) {
              if (fillCheckbox(field, true)) {
                filledCount++;
              }
            }
          } else {
            // Regular checkbox/radio handling
            if (fillCheckbox(field, data[fieldType])) {
              filledCount++;
            }
          }
        } else if (field.type === 'file' && fieldType === 'resume') {
          // Handle resume file upload
          if (data.resumeFileData) {
            console.log('[Job Autofill] Attempting to attach resume file to field:', field);
            if (fillFileUpload(field, data)) {
              filledCount++;
              console.log('[Job Autofill] Successfully attached resume file');
            } else {
              console.warn('[Job Autofill] Failed to attach resume file');
            }
          }
        } else if (field.tagName === 'TEXTAREA') {
          // Handle textarea fields (like education)
          if (fillField(field, data[fieldType])) {
            filledCount++;
          }
        } else {
          if (fillField(field, data[fieldType])) {
            filledCount++;
          }
        }
      } else if (fieldType === 'resume') {
        console.log('[Job Autofill] Resume file input field not found on page');
      }
    }

    // Handle full name splitting
    if (data.fullName && !data.firstName) {
      const nameParts = data.fullName.trim().split(/\s+/);
      if (nameParts.length >= 2) {
        const firstNameField = findField('firstName', FIELD_PATTERNS.firstName);
        const lastNameField = findField('lastName', FIELD_PATTERNS.lastName);
        
        if (firstNameField) {
          fillField(firstNameField, nameParts[0]);
          filledCount++;
          totalFields++;
        }
        if (lastNameField) {
          fillField(lastNameField, nameParts.slice(1).join(' '));
          filledCount++;
          totalFields++;
        }
      }
    }

    return { filled: filledCount, total: totalFields };
  }

  // Listen for messages from popup/background
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('[Job Autofill] Message received:', request.action);
    
    if (request.action === 'fillForm') {
      console.log('[Job Autofill] Filling form with data:', request.data);
      // Get resume file data if available (from both sync and local storage)
      chrome.storage.sync.get(['resumeData', 'settings'], (syncResult) => {
        const formData = { ...request.data };
        const metadata = syncResult.resumeData || {};
        const settings = syncResult.settings || {};
        
        // Get file data from local storage
        chrome.storage.local.get(['resumeFileData'], async (localResult) => {
          if (localResult.resumeFileData) {
            formData.resumeFileData = localResult.resumeFileData.resumeFileData;
            formData.resumeFileName = metadata.resumeFileName || metadata.fileName;
            formData.resumeFileType = localResult.resumeFileData.resumeFileType;
          } else if (metadata.resumeFileData) {
            // Fallback to old storage location (for backward compatibility)
            formData.resumeFileData = metadata.resumeFileData;
            formData.resumeFileName = metadata.resumeFileName || metadata.fileName;
          }
          
          // Check if AI is enabled and API key is available
          const useAI = settings.useAI !== false; // Default to true if not set
          const hasApiKey = !!settings.geminiApiKey;
          
          if (useAI && hasApiKey) {
            try {
              // Use AI to analyze and fill form
              console.log('[Job Autofill] Using AI for intelligent field matching...');
              const result = await fillFormWithAI(formData);
              console.log('[Job Autofill] AI Fill result:', result);
              sendResponse({ success: true, result });
            } catch (error) {
              console.error('[Job Autofill] AI fill error, falling back to pattern matching:', error);
              // Fallback to pattern matching if AI fails
              fillForm(formData).then(result => {
                console.log('[Job Autofill] Pattern matching fill result:', result);
                sendResponse({ success: true, result });
              }).catch(err => {
                console.error('[Job Autofill] Fill error:', err);
                sendResponse({ success: false, error: err.message });
              });
            }
          } else {
            // Use pattern matching (original method)
            fillForm(formData).then(result => {
              console.log('[Job Autofill] Fill result:', result);
              sendResponse({ success: true, result });
            }).catch(error => {
              console.error('[Job Autofill] Fill error:', error);
              sendResponse({ success: false, error: error.message });
            });
          }
        });
      });
      return true; // Keep channel open for async response
    }

    if (request.action === 'scanForm') {
      console.log('[Job Autofill] Scanning form fields...');
      const fields = [];
      const allInputs = document.querySelectorAll('input, textarea, select');
      
      allInputs.forEach(input => {
        const label = input.labels?.[0]?.textContent || '';
        const placeholder = input.placeholder || '';
        const name = input.name || '';
        const id = input.id || '';
        
        fields.push({
          type: input.type || input.tagName.toLowerCase(),
          label,
          placeholder,
          name,
          id,
          value: input.value
        });
      });

      console.log('[Job Autofill] Found', fields.length, 'fields');
      sendResponse({ success: true, fields });
      return true;
    }
  });

  // Auto-fill on page load if enabled
  chrome.storage.sync.get(['autoFill', 'resumeData', 'settings'], (syncResult) => {
    if (syncResult.autoFill && syncResult.resumeData) {
      // Get file data from local storage
      chrome.storage.local.get(['resumeFileData'], (localResult) => {
        const formData = { ...syncResult.resumeData, ...syncResult.settings };
        
        // Merge file data if available
        if (localResult.resumeFileData) {
          formData.resumeFileData = localResult.resumeFileData.resumeFileData;
          formData.resumeFileType = localResult.resumeFileData.resumeFileType;
        }
        
        setTimeout(() => {
          fillForm(formData);
        }, 2000); // Wait 2 seconds for dynamic forms to load
      });
    }
  });
})();

