# Text to PDF

> Minimal web app to convert text & Markdown into beautiful PDFs. No signup. No API. Just clean conversion.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ Features

- 📝 **Instant Conversion** - Convert plain text to PDF instantly
- 📘 **Markdown Support** - Headings, bold, italic, lists, blockquotes, horizontal rules
- 🎯 **Drag & Drop** - Upload `.txt` or `.md` files with drag & drop
- 👁️ **Live Preview** - Preview your PDF before downloading
- 🎨 **3 Themes** - Light, Dark, and Sepia themes
- 📄 **Multiple Formats** - Support for A4, Letter, and Legal page sizes
- 🔄 **Orientations** - Portrait and Landscape modes
- 🔤 **Font Options** - Sans, Serif, and Mono font families
- 📏 **Customizable** - Adjust font size, margins, line spacing, and more
- 🎭 **Professional Features** - Page numbers, line numbers, custom headers
- 📊 **Real-time Stats** - Character, word, and line counts
- 🎭 **4 Templates** - Resume, Report, Letter, and Notes templates
- 📦 **Batch Processing** - Convert multiple files at once and export as ZIP
- 💾 **Auto-Save** - Automatically saves your work to browser storage
- ⌨️ **Keyboard Shortcuts** - Quick access with Ctrl+P, Ctrl+S, Ctrl+N, Ctrl+O
- 🖼️ **PNG Export** - Export documents as PNG images
- 📁 **Recent Files** - Quick access to recently opened files
- ✅ **No Authentication** - No signup required
- 📵 **No Ads** - Completely ad-free
- 🔒 **No Watermarks** - Clean PDFs without watermarks

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/adhi-debug/TxtPdf.git
cd TxtPdf

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173/`

### Building for Production

```bash
npm run build
npm run preview
```

## 💻 Usage

1. **Enter Text** - Type or paste your text/markdown in the editor
2. **Customize** - Adjust settings (font, size, theme, margins, etc.)
3. **Preview** - Click the "Preview" button to see your PDF
4. **Download** - Click "Download PDF" to save your file

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + P` | Toggle preview |
| `Ctrl + S` | Save/Download PDF |
| `Ctrl + N` | Clear all text |
| `Ctrl + O` | Open file |

### Using Templates

Quick-start with professional templates:
- **Resume** - Pre-formatted resume template
- **Report** - Business report layout
- **Letter** - Professional letter format
- **Notes** - Meeting notes template

### Batch Processing

1. Click "Batch Upload"
2. Select multiple `.txt` or `.md` files
3. Click "Process Batch"
4. Download all PDFs as a single ZIP file

## 🛠️ Tech Stack

- **React** 19.0.0 - UI framework
- **Vite** 8.0.9 - Build tool & dev server
- **jsPDF** 4.2.1 - PDF generation
- **JSZip** 3.10.1 - ZIP file creation
- **Vanilla CSS** - Apple-inspired design with dark theme

## 📱 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers supported

## 🎨 Customization

All PDF settings can be customized:
- **Page Size** - A4, Letter, Legal
- **Orientation** - Portrait, Landscape
- **Font Family** - Sans (Roboto), Serif, Mono
- **Font Size** - Small, Medium, Large
- **Margins** - Narrow, Normal, Wide
- **Line Spacing** - Compact, Normal, Relaxed
- **Theme** - Light, Dark, Sepia
- **Headers & Footers** - Custom text per page
- **Page Numbers** - Enable/disable
- **Line Numbers** - Enable/disable (great for code)

## 🎯 How It Works

1. All processing happens **client-side** in your browser
2. No server uploads - your data stays on your machine
3. Markdown is parsed and converted to formatted PDF
4. Styling is applied instantly
5. Download your PDF directly

## 📝 License

MIT License - See below for full details

Copyright (c) 2024 adhi-debug

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## 👨‍💻 Author

**adhi-debug**
- GitHub: [@adhi-debug](https://github.com/adhi-debug)

## 🤝 Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Support

If you encounter any issues or have suggestions, please open an issue on GitHub.

## ❤️ Acknowledgments

- React team for the amazing framework
- jsPDF team for PDF generation library
- Inspired by minimal design principles

---

Made with ❤️ by adhi-debug

---

## Privacy
All processing happens **locally in your browser**.
No text is uploaded to a server.
Your content never leaves your device.

---

## Installation
```bash
# Clone the repo
git clone https://github.com/berkinyilmaz/text-to-pdf.git

# Install dependencies
cd text-to-pdf
npm install

# Run locally
npm run dev
