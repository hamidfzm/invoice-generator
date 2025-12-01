# Invoice Generator

A simple, elegant single-page invoice generator that runs entirely in the browser. No server required - works perfectly with GitHub Pages!

![Invoice Generator](https://img.shields.io/badge/GitHub-Pages-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

- 📝 **Create Professional Invoices** - Clean, professional invoice design
- 💾 **Local Storage** - All data saved in your browser
- 📤 **PDF Export** - Download invoices as PDF files
- 👤 **Profile Memory** - Your details are remembered for future invoices
- 📱 **Responsive Design** - Works on desktop and mobile
- 🎨 **Modern UI** - Beautiful dark theme with gold accents
- 🔒 **Privacy First** - All data stays in your browser

## Quick Start

### Option 1: Use GitHub Pages

1. Fork this repository
2. Go to your repo's **Settings** → **Pages**
3. Under "Source", select **main** branch
4. Click **Save**
5. Your invoice generator will be live at `https://yourusername.github.io/invoice-generator`

### Option 2: Run Locally

Simply open `index.html` in your web browser. No server needed!

```bash
# Or use any simple HTTP server
npx serve .
# or
python -m http.server 8000
```

## How to Use

1. **Fill in your details** (From section) - These will be saved for future invoices
2. **Add client information** (To section)
3. **Set invoice number and date**
4. **Add line items** - Description, hours, and rate
5. **Add bank details** for payment
6. **Preview** your invoice in real-time
7. **Export to PDF** when ready

## Data Storage

All data is stored locally in your browser using `localStorage`:
- **Profile**: Your details and bank information (persists across sessions)
- **Invoices**: All saved invoices (can be loaded and edited later)

No data is sent to any server. Your information stays on your device.

## Technologies Used

- Pure HTML, CSS, and JavaScript
- [html2pdf.js](https://github.com/eKoopmans/html2pdf.js) for PDF generation
- Google Fonts (Libre Baskerville & Source Sans Pro)

## License

MIT License - feel free to use and modify for your needs!

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

