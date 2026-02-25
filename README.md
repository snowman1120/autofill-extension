# Job Application Autofill Chrome Extension

A Chrome extension that automatically fills out job application forms using your saved resume data and preferences. Similar to JobRight Autofill, this extension helps streamline your job application process.

## Features

- 📝 **Resume Data Management**: Store your personal information, contact details, and online presence
- ⚙️ **Application Preferences**: Save your work authorization status, relocation preferences, travel availability, and more
- 🚀 **Smart Form Detection**: Automatically detects and maps common job application form fields
- ✨ **One-Click Autofill**: Fill out entire job application forms with a single click
- 📊 **Progress Tracking**: See how many required fields you've filled out
- 🔄 **Auto-Fill Option**: Optionally automatically fill forms when visiting job application pages

## Installation

1. **Download the Extension**
   - Clone or download this repository to your computer

2. **Create Extension Icons** (Required before loading)
   - Open `create_icons.html` in your browser
   - Click "Generate Icons" to create placeholder icons
   - Click each "Download" button to save `icon16.png`, `icon48.png`, and `icon128.png`
   - Place all three icon files in the `icons` folder
   - Alternatively, use your own icons (see `icons/README.md` for details)

3. **Load Extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in the top right)
   - Click "Load unpacked"
   - Select the folder containing the extension files

4. **Set Up Your Information**
   - Click the extension icon in your Chrome toolbar
   - Click "Settings" or the extension icon to open the options page
   - Fill in your resume data and preferences
   - Upload your resume file (optional)
   - Click "Save All Changes"

## Usage

### Manual Autofill

1. Navigate to a job application page on any company website
2. Click the extension icon in your toolbar
3. Click the "Autofill" button
4. The extension will automatically detect and fill form fields

### Auto-Fill Mode

1. Open the extension settings
2. Go to the "Preferences" tab
3. Check "Automatically fill forms when I visit job application pages"
4. Save your changes
5. When you visit job application pages, forms will be filled automatically

## Supported Form Fields

The extension can detect and fill the following types of fields:

- **Personal Information**: Full name, first name, last name
- **Contact**: Email, phone number
- **Address**: Street address, city, state, zip code, country
- **Online Presence**: LinkedIn, GitHub, portfolio URLs
- **Application Preferences**: Work authorization, relocation, travel percentage
- **Other**: Resume upload, cover letter, salary expectations, notice period

## Field Detection

The extension uses intelligent pattern matching to detect form fields, looking for:
- Field labels
- Placeholder text
- Field names and IDs
- ARIA labels

## Storage

All your data is stored locally in Chrome's sync storage, meaning:
- Your data stays private on your device
- It syncs across your Chrome browsers (if sync is enabled)
- No external servers are involved

## Privacy

- All data is stored locally in your browser
- No data is sent to external servers
- The extension only runs on pages you visit

## Troubleshooting

### Forms Not Filling

- Make sure you've saved your resume data and settings
- Check that the page has fully loaded before clicking Autofill
- Some dynamic forms may require a manual page refresh
- Try clicking the field manually first, then use Autofill

### Fields Not Detected

- The extension uses pattern matching - if a field uses unusual labels, it might not be detected
- You can manually fill fields that aren't detected
- Submit feedback if you find sites that need better field detection

## Development

### File Structure

```
autofill_extension/
├── manifest.json       # Extension configuration
├── background.js       # Service worker
├── content.js          # Form filling logic
├── popup.html          # Extension popup UI
├── popup.js            # Popup functionality
├── popup.css           # Popup styles
├── options.html        # Settings page
├── options.js          # Settings functionality
├── options.css         # Settings styles
└── icons/              # Extension icons (create this folder)
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

### Icons

You'll need to create icons for the extension:
- Create an `icons` folder
- Add `icon16.png`, `icon48.png`, and `icon128.png`
- Or use placeholder images from any icon generator

## License

MIT License - feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues or feature requests, please open an issue on the repository.

