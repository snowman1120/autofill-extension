# Debugging Guide for Chrome Extension

## Quick Debug Checklist

1. ✅ Check extension is loaded: `chrome://extensions/`
2. ✅ Check for errors in extension console
3. ✅ Check content script errors in page DevTools
4. ✅ Check background script errors
5. ✅ Verify permissions and manifest
6. ✅ Test storage operations
7. ✅ Check network/console logs

---

## 1. Check Extension Status

### View Extension Errors
1. Go to `chrome://extensions/`
2. Find "Job Application Autofill"
3. Look for red error badges
4. Click "Errors" or "Details" → "Inspect views: background page" or "service worker"

### Enable Developer Mode
- Make sure "Developer mode" is ON (top right toggle)
- This shows more detailed error information

---

## 2. Debug Background Script (Service Worker)

### Method 1: Extension Service Worker
1. Go to `chrome://extensions/`
2. Find your extension
3. Click "service worker" link (next to "Inspect views")
4. This opens DevTools for the background script

### Method 2: Direct Console
1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "service worker" under your extension
4. Check Console tab for errors

### Common Background Issues
- Storage operations not working → Check permissions in manifest.json
- Messages not received → Verify message passing syntax
- Service worker inactive → Check if it's been stopped

### Debug Background Script Code
```javascript
// Add to background.js for debugging
console.log('Background script loaded');

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Message received:', request);
  // ... your code
});
```

---

## 3. Debug Content Script

### Method 1: Page DevTools
1. Navigate to a webpage where the extension should work
2. Right-click → "Inspect" (or F12)
3. Go to "Console" tab
4. Look for errors from `content.js`
5. You can also set breakpoints in Sources tab

### Method 2: Console Logging
The content script runs in the page context, so you can:
- Use `console.log()` in content.js
- View logs in the page's DevTools console
- Check for CORS or permission errors

### Debug Content Script Code
```javascript
// Add to content.js
console.log('Content script loaded on:', window.location.href);

// Check if extension is working
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received:', request);
  // ... your code
});
```

---

## 4. Debug Popup & Options Pages

### Popup Debugging
1. Click the extension icon to open popup
2. Right-click inside the popup → "Inspect"
3. Or: `chrome://extensions/` → Find extension → "Inspect views: popup.html"

### Options Page Debugging
1. Right-click on options page → "Inspect"
2. Or: `chrome://extensions/` → Find extension → "Inspect views: options.html"
3. Check Console for JavaScript errors
4. Check Network tab for failed requests

### Debug Popup/Options Code
```javascript
// Add to popup.js or options.js
console.log('Popup/Options loaded');
console.log('Resume data:', resumeData);
console.log('Settings:', settings);
```

---

## 5. Check Storage Operations

### View Stored Data
1. Open popup or options page DevTools
2. Go to "Application" tab (Chrome) or "Storage" tab
3. Expand "Chrome Extension Local Storage" or "Sync Storage"
4. Check if your data is saved

### Debug Storage in Code
```javascript
// Check what's stored
chrome.storage.sync.get(null, (items) => {
  console.log('All stored items:', items);
});

// Check specific key
chrome.storage.sync.get(['resumeData'], (result) => {
  console.log('Resume data:', result.resumeData);
});
```

---

## 6. Common Issues & Solutions

### Issue: Extension Not Loading
**Symptoms:** Red error badge in `chrome://extensions/`

**Solutions:**
- Check `manifest.json` syntax (use JSON validator)
- Verify all file paths in manifest exist
- Check icon files are present in `icons/` folder
- Look at error message in extension details

### Issue: Content Script Not Running
**Symptoms:** Form filling doesn't work, no console logs

**Solutions:**
- Check `matches` in manifest.json includes the URL
- Verify `content.js` is listed in manifest
- Check if page has CSP (Content Security Policy) blocking scripts
- Try reloading the extension after changes
- Check console for injection errors

### Issue: Storage Not Working
**Symptoms:** Data not saving/loading

**Solutions:**
- Verify "storage" permission in manifest.json
- Check if you're using `chrome.storage.sync` vs `chrome.storage.local`
- Verify callback functions are handling responses
- Check quota limits (sync storage has 100KB limit)

### Issue: Messages Not Received
**Symptoms:** Popup can't communicate with content script

**Solutions:**
- Verify message passing syntax is correct
- Check if content script is actually injected
- Ensure `sendResponse` is returned properly for async
- Check for errors in message handlers

### Issue: Forms Not Filling
**Symptoms:** Clicking autofill does nothing

**Solutions:**
- Check content script console for errors
- Verify field detection patterns match the form
- Check if form fields are dynamically loaded (may need delay)
- Test with `console.log()` to see detected fields
- Verify resume data is actually saved

---

## 7. Step-by-Step Debugging Workflow

### Step 1: Load Extension
```
1. chrome://extensions/
2. Enable Developer mode
3. Click "Reload" on your extension
4. Check for any immediate errors
```

### Step 2: Test Background Script
```
1. Click "service worker" link
2. Check console for "Background script loaded"
3. Try sending a test message
4. Check if storage operations work
```

### Step 3: Test Content Script
```
1. Navigate to a test page
2. Open DevTools (F12)
3. Check console for "Content script loaded"
4. Try clicking autofill from popup
5. Watch console for messages/errors
```

### Step 4: Test Popup
```
1. Click extension icon
2. Right-click popup → Inspect
3. Check console for errors
4. Try clicking buttons and watch logs
```

### Step 5: Test Storage
```
1. Open options page
2. Fill in some data
3. Click "Save"
4. Open DevTools → Application → Storage
5. Verify data is saved
6. Reload popup and check if data loads
```

---

## 8. Useful Debugging Code Snippets

### Test Message Passing
```javascript
// In popup.js or options.js
chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
  chrome.tabs.sendMessage(tabs[0].id, {action: 'test'}, (response) => {
    console.log('Response:', response);
  });
});

// In content.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Received message:', request);
  sendResponse({success: true});
  return true;
});
```

### Test Form Detection
```javascript
// In content.js console or code
const inputs = document.querySelectorAll('input, textarea, select');
console.log('Found', inputs.length, 'form fields');
inputs.forEach((input, i) => {
  console.log(`Field ${i}:`, {
    type: input.type,
    name: input.name,
    id: input.id,
    placeholder: input.placeholder,
    label: input.labels?.[0]?.textContent
  });
});
```

### Monitor Storage Changes
```javascript
// In background.js
chrome.storage.onChanged.addListener((changes, namespace) => {
  console.log('Storage changed:', changes, namespace);
});
```

---

## 9. Chrome DevTools Tips

### Console Shortcuts
- `chrome.runtime` - Access extension runtime API
- `chrome.storage` - Access storage (if in extension context)
- `chrome.tabs` - Access tabs API (if in extension context)

### Network Tab
- Check if content scripts are loading
- Verify no CORS errors
- Check for blocked resources

### Sources Tab
- Set breakpoints in your scripts
- Step through code execution
- Inspect variables

### Application Tab
- View Chrome Extension storage
- Check permissions
- View service workers

---

## 10. Debugging Checklist

- [ ] Extension loads without errors
- [ ] Background script console shows no errors
- [ ] Content script loads on target pages
- [ ] Popup opens and displays correctly
- [ ] Options page saves data
- [ ] Storage operations work
- [ ] Message passing works between components
- [ ] Form fields are detected
- [ ] Autofill button works
- [ ] Data persists after reload

---

## 11. Quick Test Commands

Open console in DevTools and run:

```javascript
// Check if content script is loaded
console.log('Content script active:', typeof chrome !== 'undefined' && chrome.runtime);

// Check stored data
chrome.storage.sync.get(null, console.log);

// Test message to background
chrome.runtime.sendMessage({action: 'test'}, console.log);

// Check current tab
chrome.tabs.query({active: true, currentWindow: true}, console.log);
```

---

## Need More Help?

1. Check Chrome Extension documentation: https://developer.chrome.com/docs/extensions/
2. Check browser console for specific error messages
3. Use `console.log()` liberally to track execution flow
4. Check manifest.json permissions match what you're using
5. Verify all file paths are correct and files exist

