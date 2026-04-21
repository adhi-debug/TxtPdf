import { useState, useCallback, useEffect, useRef } from 'react'
import JSZip from 'jszip'
import { generatePdf, getPreviewUrl, downloadPdf, downloadAsPng } from './utils/generatePdf'

const PLACEHOLDER_TEXT = `# Hayalet Sevgilim

**Irem**

---

Ceza mı bu
Çektiğim çile mi
Yıllardır tuttuğum nöbet bitmeyecek mi?

Bir küçük kar tanesi gibiyim
Avucunda eriyen dön bebeğim
Gözyaşlarını görürsem
Erir kanatlarım
Uçamam rüyalarında yanına

Sonsuzluk senle başladı
O küçük dünyamda
Unutma gittiğinde yarım kaldım

Çöllerdeyim yanıyorum
Kutuptayım üşüyorum
Ceza benim çekiyorum ne olur dön

Uzanıyorum tutamıyorum
Özlüyorum ağlıyorum
Yasak mısın anlamıyorum ne olur dön

Sevmesen de beni özledim sesini
Git desem de yine gitmesen
Yıllardır çektiğim bu hasret mi çile mi?
Haram mısın bana bi' bilsem

> Bebeğim benim, hayalet sevgilim
> Bebeğim benim, hayalet sevgilim
> Hayalet sevgilim`

export default function App() {
  const [text, setText] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [filename, setFilename] = useState('document')
  const [showHelp, setShowHelp] = useState(false)
  const [batchFiles, setBatchFiles] = useState([])
  const [isBatchProcessing, setIsBatchProcessing] = useState(false)
  const [recentFiles, setRecentFiles] = useState([])
  const textareaRef = useRef(null)
  const pdfDocRef = useRef(null)

  const [settings, setSettings] = useState({
    font: 'sans',
    fontSize: 'medium',
    pageSize: 'a4',
    orientation: 'portrait',
    theme: 'light',
    showLineNumbers: false,
    headerText: '',
    showPageNumbers: true,
    enableMarkdown: true,
    margin: 'normal',
    lineSpacing: 'normal',
    showWordCount: true,
    autoSave: false,
  })

  const stats = {
    characters: text.length,
    words: text.trim() ? text.trim().split(/\s+/).length : 0,
    lines: text ? text.split('\n').length : 0,
    readingTime: Math.ceil((text.trim() ? text.trim().split(/\s+/).length : 0) / 200), // 200 words per minute
    pages: Math.ceil((text.trim() ? text.trim().split(/\s+/).length : 0) / 300), // ~300 words per page
  }

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setPreviewUrl(null)
  }

  const handleTextChange = (e) => {
    setText(e.target.value)
    setPreviewUrl(null)
  }

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file && (file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md'))) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setText(event.target.result)
        setPreviewUrl(null)
        const name = file.name.replace(/\.(txt|md)$/, '')
        setFilename(name)
        saveToRecent(file.name, event.target.result)
      }
      reader.readAsText(file)
    }
  }, [])

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setText(event.target.result)
        setPreviewUrl(null)
        const name = file.name.replace(/\.(txt|md)$/, '')
        setFilename(name)
        saveToRecent(file.name, event.target.result)
      }
      reader.readAsText(file)
    }
  }

  const handleBatchFileSelect = (e) => {
    const files = Array.from(e.target.files).filter(file => 
      file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.md')
    )
    setBatchFiles(files)
  }

  const processBatchFiles = async () => {
    if (batchFiles.length === 0) return

    setIsBatchProcessing(true)
    const zip = new JSZip()

    for (const file of batchFiles) {
      const reader = new FileReader()
      const content = await new Promise((resolve) => {
        reader.onload = (e) => resolve(e.target.result)
        reader.readAsText(file)
      })

      const doc = generatePdf(content, settings)
      const pdfBlob = doc.output('blob')
      const filename = file.name.replace(/\.(txt|md)$/, '') + '.pdf'
      zip.file(filename, pdfBlob)
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(zipBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'batch-pdfs.zip'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setIsBatchProcessing(false)
    setBatchFiles([])
  }

  const generatePreview = useCallback(() => {
    if (!text.trim()) return

    setIsGenerating(true)
    setTimeout(() => {
      try {
        const doc = generatePdf(text, settings)
        pdfDocRef.current = doc
        const url = getPreviewUrl(doc)
        setPreviewUrl(url)
        setShowPreview(true)
      } catch (err) {
        console.error('PDF generation error:', err)
      }
      setIsGenerating(false)
    }, 100)
  }, [text, settings])

  const handleDownload = () => {
    if (!text.trim()) return

    if (pdfDocRef.current) {
      downloadPdf(pdfDocRef.current, filename)
    } else {
      const doc = generatePdf(text, settings)
      downloadPdf(doc, filename)
    }
  }

  const clearAll = () => {
    setText('')
    setPreviewUrl(null)
    setShowPreview(false)
    pdfDocRef.current = null
    setFilename('document')
    if (textareaRef.current) {
      textareaRef.current.focus()
    }
  }

  const loadExample = () => {
    setText(PLACEHOLDER_TEXT)
    setPreviewUrl(null)
    setFilename('example-document')
  }

  const loadTemplate = (templateType) => {
    const templates = {
      resume: {
        text: `# John Doe
## Software Developer

### Contact Information
- Email: john.doe@email.com
- Phone: (555) 123-4567
- LinkedIn: linkedin.com/in/johndoe

### Professional Summary
Experienced software developer with 5+ years of expertise in full-stack development, specializing in React, Node.js, and cloud technologies.

### Skills
- **Frontend**: React, Vue.js, HTML5, CSS3, JavaScript
- **Backend**: Node.js, Python, Express.js, REST APIs
- **Database**: MongoDB, PostgreSQL, Redis
- **Tools**: Git, Docker, AWS, Jenkins

### Experience

#### Senior Developer | Tech Corp (2020-Present)
- Led development of microservices architecture serving 1M+ users
- Improved application performance by 40% through optimization
- Mentored junior developers and conducted code reviews

#### Developer | Startup Inc (2018-2020)
- Built responsive web applications using React and Node.js
- Implemented CI/CD pipelines reducing deployment time by 60%
- Collaborated with design team to create pixel-perfect UIs

### Education
**Bachelor of Science in Computer Science**
University Name, 2018
- GPA: 3.8/4.0
- Relevant Coursework: Data Structures, Algorithms, Software Engineering`,
        settings: { font: 'sans', fontSize: 'medium', pageSize: 'a4', orientation: 'portrait', theme: 'light', showLineNumbers: false, headerText: '', showPageNumbers: true, enableMarkdown: true, margin: 'normal', lineSpacing: 'normal' },
        filename: 'resume'
      },
      report: {
        text: `# Quarterly Business Report
## Q3 2024

### Executive Summary
This report covers the third quarter performance metrics and strategic initiatives for our organization.

### Key Metrics

| Metric | Q3 2024 | Q2 2024 | Change |
|--------|---------|---------|--------|
| Revenue | $2.4M | $2.1M | +14% |
| Customers | 15,420 | 14,850 | +4% |
| Conversion Rate | 3.2% | 2.8% | +0.4% |

### Department Performance

#### Sales Department
- Achieved 114% of quarterly target
- Closed 3 major enterprise deals
- Expanded team by 2 new hires

#### Marketing Department
- Increased website traffic by 35%
- Launched 2 new marketing campaigns
- Improved social media engagement by 50%

#### Product Development
- Released 3 major feature updates
- Reduced bug reports by 25%
- Improved user satisfaction scores

### Challenges & Solutions
- **Challenge**: Supply chain disruptions
- **Solution**: Diversified supplier network, implemented inventory buffer
- **Result**: Maintained 98% on-time delivery rate

### Future Outlook
- Projected Q4 revenue: $2.8M (+17% growth)
- New product launch scheduled for December
- Expansion into 2 new markets planned

### Recommendations
1. Continue investment in marketing automation
2. Expand sales team by 3 additional members
3. Accelerate digital transformation initiatives

---
*Report generated on: ${new Date().toLocaleDateString()}*`,
        settings: { font: 'serif', fontSize: 'medium', pageSize: 'a4', orientation: 'portrait', theme: 'light', showLineNumbers: false, headerText: 'Confidential - Quarterly Business Report', showPageNumbers: true, enableMarkdown: true, margin: 'normal', lineSpacing: 'normal' },
        filename: 'quarterly-report'
      },
      letter: {
        text: `[Your Name]
[Your Address]
[City, State, ZIP Code]
[Email Address]
[Phone Number]
[Date]

[Recipient's Name]
[Recipient's Title]
[Company Name]
[Company Address]
[City, State, ZIP Code]

Dear [Recipient's Name],

I am writing to [purpose of the letter].

[Body paragraph 1: Introduce yourself and state the purpose of your letter.]

[Body paragraph 2: Provide supporting details, facts, or examples.]

[Body paragraph 3: Explain what you want the recipient to do or how you would like them to respond.]

Thank you for your time and consideration. I look forward to hearing from you soon.

Sincerely,

[Your Name]
[Your Title]
[Your Contact Information]`,
        settings: { font: 'serif', fontSize: 'medium', pageSize: 'letter', orientation: 'portrait', theme: 'light', showLineNumbers: false, headerText: '', showPageNumbers: false, enableMarkdown: false, margin: 'wide', lineSpacing: 'relaxed' },
        filename: 'business-letter'
      },
      notes: {
        text: `# Meeting Notes
**Date:** ${new Date().toLocaleDateString()}
**Time:** ${new Date().toLocaleTimeString()}
**Attendees:** [List attendees]

## Agenda
1. Project updates
2. Budget review
3. Next steps

## Discussion Points

### Project Updates
- [ ] Task 1 - Status: In progress
- [ ] Task 2 - Status: Completed
- [ ] Task 3 - Status: Pending review

### Action Items
- [ ] Action 1 - Assigned to: [Name] - Due: [Date]
- [ ] Action 2 - Assigned to: [Name] - Due: [Date]
- [ ] Action 3 - Assigned to: [Name] - Due: [Date]

### Decisions Made
- Decision 1: [Description]
- Decision 2: [Description]

## Next Meeting
**Date:** [Next meeting date]
**Time:** [Next meeting time]
**Location:** [Meeting location or virtual link]

---
*Notes taken by: [Your Name]*`,
        settings: { font: 'sans', fontSize: 'small', pageSize: 'a4', orientation: 'portrait', theme: 'light', showLineNumbers: false, headerText: '', showPageNumbers: true, enableMarkdown: true, margin: 'normal', lineSpacing: 'compact' },
        filename: 'meeting-notes'
      }
    }

    const template = templates[templateType]
    if (template) {
      setText(template.text)
      setSettings(prev => ({ ...prev, ...template.settings }))
      setFilename(template.filename)
      setPreviewUrl(null)
    }
  }

  const saveToRecent = (name, content) => {
    const newRecent = [{ name, content, timestamp: Date.now() }, ...recentFiles.filter(f => f.name !== name)].slice(0, 5)
    setRecentFiles(newRecent)
    localStorage.setItem('textToPdf_recent', JSON.stringify(newRecent))
  }

  const loadRecentFile = (file) => {
    setText(file.content)
    setFilename(file.name.replace(/\.(txt|md)$/, ''))
    setPreviewUrl(null)
  }

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'p':
            e.preventDefault()
            if (text.trim()) {
              generatePreview()
            }
            break
          case 's':
            e.preventDefault()
            if (text.trim()) {
              handleDownload()
            }
            break
          case 'n':
            e.preventDefault()
            clearAll()
            break
          case 'o':
            e.preventDefault()
            document.querySelector('input[type="file"]').click()
            break
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [text, generatePreview, handleDownload, clearAll])

  // Auto-save functionality
  useEffect(() => {
    const savedText = localStorage.getItem('textToPdf_text')
    const savedSettings = localStorage.getItem('textToPdf_settings')
    const savedFilename = localStorage.getItem('textToPdf_filename')
    const savedRecent = localStorage.getItem('textToPdf_recent')

    if (savedText) setText(savedText)
    if (savedSettings) setSettings(JSON.parse(savedSettings))
    if (savedFilename) setFilename(savedFilename)
    if (savedRecent) setRecentFiles(JSON.parse(savedRecent))
  }, [])

  useEffect(() => {
    if (settings.autoSave !== false) {
      localStorage.setItem('textToPdf_text', text)
      localStorage.setItem('textToPdf_settings', JSON.stringify(settings))
      localStorage.setItem('textToPdf_filename', filename)
      localStorage.setItem('textToPdf_recent', JSON.stringify(recentFiles))
    }
  }, [text, settings, filename, recentFiles])

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div>
            <h1>Text to PDF</h1>
            <p className="subtitle">Convert text & Markdown to beautiful PDFs</p>
          </div>
          <button
            className="help-btn"
            onClick={() => setShowHelp(true)}
            aria-label="Help & Shortcuts"
          >
            ?
          </button>
        </div>
      </header>

      <main className="main">
        <div className="editor-section">
          <div className="editor-header">
            <div className="editor-title">
              <span>Editor</span>
              <div className="stats">
                <span>{stats.characters} chars</span>
                <span>{stats.words} words</span>
                <span>{stats.lines} lines</span>
                <span>{stats.readingTime} min read</span>
                <span>~{stats.pages} pages</span>
              </div>
            </div>
            <div className="editor-actions">
              <button
                className="btn-ghost"
                onClick={loadExample}
                aria-label="Load example text"
              >
                Example
              </button>
              {text && (
                <button
                  className="btn-ghost"
                  onClick={clearAll}
                  aria-label="Clear all"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div
            className={`textarea-wrapper ${isDragging ? 'dragging' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <textarea
              ref={textareaRef}
              value={text}
              onChange={handleTextChange}
              placeholder="Start typing or drop a .txt / .md file here..."
              spellCheck={false}
              aria-label="Text input"
            />
            {isDragging && (
              <div className="drop-overlay">
                <span>Drop file here</span>
              </div>
            )}
          </div>

          <div className="file-input-row">
            <label className="file-label">
              <input
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                onChange={handleFileSelect}
                hidden
              />
              <span>Upload .txt or .md</span>
            </label>
            <label className="file-label batch-label">
              <input
                type="file"
                accept=".txt,.md,text/plain,text/markdown"
                multiple
                onChange={handleBatchFileSelect}
                hidden
              />
              <span>Batch Upload ({batchFiles.length} files)</span>
            </label>
            {batchFiles.length > 0 && (
              <button
                className="btn-secondary batch-process-btn"
                onClick={processBatchFiles}
                disabled={isBatchProcessing}
              >
                {isBatchProcessing ? 'Processing...' : 'Process Batch'}
              </button>
            )}
          </div>
        </div>

        <div className="settings-section">
          <h2 className="section-title">Templates</h2>
          <div className="templates-grid">
            <button
              className="template-btn"
              onClick={() => loadTemplate('resume')}
            >
              📄 Resume
            </button>
            <button
              className="template-btn"
              onClick={() => loadTemplate('report')}
            >
              📊 Report
            </button>
            <button
              className="template-btn"
              onClick={() => loadTemplate('letter')}
            >
              ✉️ Letter
            </button>
            <button
              className="template-btn"
              onClick={() => loadTemplate('notes')}
            >
              📝 Notes
            </button>
          </div>

          {recentFiles.length > 0 && (
            <>
              <h2 className="section-title">Recent Files</h2>
              <div className="recent-files-list">
                {recentFiles.map((file, index) => (
                  <button
                    key={index}
                    className="recent-file-btn"
                    onClick={() => loadRecentFile(file)}
                    title={`Last opened: ${new Date(file.timestamp).toLocaleString()}`}
                  >
                    <span className="recent-file-name">{file.name}</span>
                    <span className="recent-file-date">
                      {new Date(file.timestamp).toLocaleDateString()}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          <h2 className="section-title">Settings</h2>

          <div className="settings-grid">
            <div className="setting-group">
              <label className="setting-label">Filename</label>
              <input
                type="text"
                className="input"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="document"
                aria-label="PDF filename"
              />
            </div>

            <div className="setting-group">
              <label className="setting-label">Font</label>
              <select
                className="select"
                value={settings.font}
                onChange={(e) => updateSetting('font', e.target.value)}
                aria-label="Font family"
              >
                <option value="sans">Sans-serif</option>
                <option value="serif">Serif</option>
                <option value="mono">Monospace</option>
              </select>
            </div>

            <div className="setting-group">
              <label className="setting-label">Size</label>
              <select
                className="select"
                value={settings.fontSize}
                onChange={(e) => updateSetting('fontSize', e.target.value)}
                aria-label="Font size"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>

            <div className="setting-group">
              <label className="setting-label">Page Size</label>
              <select
                className="select"
                value={settings.pageSize}
                onChange={(e) => updateSetting('pageSize', e.target.value)}
                aria-label="Page size"
              >
                <option value="a4">A4</option>
                <option value="letter">Letter</option>
                <option value="legal">Legal</option>
              </select>
            </div>

            <div className="setting-group">
              <label className="setting-label">Margin</label>
              <select
                className="select"
                value={settings.margin || 'normal'}
                onChange={(e) => updateSetting('margin', e.target.value)}
                aria-label="Page margin"
              >
                <option value="narrow">Narrow</option>
                <option value="normal">Normal</option>
                <option value="wide">Wide</option>
              </select>
            </div>

            <div className="setting-group">
              <label className="setting-label">Line Spacing</label>
              <select
                className="select"
                value={settings.lineSpacing || 'normal'}
                onChange={(e) => updateSetting('lineSpacing', e.target.value)}
                aria-label="Line spacing"
              >
                <option value="compact">Compact</option>
                <option value="normal">Normal</option>
                <option value="relaxed">Relaxed</option>
              </select>
            </div>

            <div className="setting-group">
              <label className="setting-label">PDF Theme</label>
              <div className="theme-options">
                {['light', 'dark', 'sepia'].map((t) => (
                  <button
                    key={t}
                    className={`theme-btn theme-${t} ${settings.theme === t ? 'active' : ''}`}
                    onClick={() => updateSetting('theme', t)}
                    aria-label={`${t} theme`}
                    aria-pressed={settings.theme === t}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group full-width">
              <label className="setting-label">Header Text</label>
              <input
                type="text"
                className="input"
                value={settings.headerText}
                onChange={(e) => updateSetting('headerText', e.target.value)}
                placeholder="Optional header text for each page..."
                aria-label="Header text"
              />
            </div>

            <div className="setting-group full-width">
              <div className="toggles">
                <label className="toggle-row">
                  <input
                    type="checkbox"
                    checked={settings.enableMarkdown}
                    onChange={(e) => updateSetting('enableMarkdown', e.target.checked)}
                  />
                  <span>Markdown</span>
                </label>

                <label className="toggle-row">
                  <input
                    type="checkbox"
                    checked={settings.showPageNumbers}
                    onChange={(e) => updateSetting('showPageNumbers', e.target.checked)}
                  />
                  <span>Page numbers</span>
                </label>

                <label className="toggle-row">
                  <input
                    type="checkbox"
                    checked={settings.showLineNumbers}
                    onChange={(e) => updateSetting('showLineNumbers', e.target.checked)}
                  />
                  <span>Line numbers</span>
                </label>
              </div>
            </div>

            <div className="setting-group full-width">
              <div className="action-buttons">
                <button
                  className="btn-secondary"
                  onClick={generatePreview}
                  disabled={!text.trim() || isGenerating}
                  aria-label="Preview PDF"
                >
                  {isGenerating ? 'Generating...' : 'Preview'}
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => {
                    if (!text.trim()) return
                    const doc = generatePdf(text, settings)
                    downloadAsPng(doc, filename)
                  }}
                  disabled={!text.trim()}
                  aria-label="Export as PNG"
                >
                  Export PNG
                </button>
                <button
                  className="btn-primary"
                  onClick={handleDownload}
                  disabled={!text.trim()}
                  aria-label="Download PDF"
                >
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showPreview && previewUrl && (
        <div className="preview-modal" onClick={() => setShowPreview(false)}>
          <div className="preview-content" onClick={(e) => e.stopPropagation()}>
            <div className="preview-header">
              <h3>Preview — {settings.pageSize.toUpperCase()} {settings.orientation}</h3>
              <button
                className="close-btn"
                onClick={() => setShowPreview(false)}
                aria-label="Close preview"
              >
                &times;
              </button>
            </div>
            <div className={`preview-frame-wrapper page-${settings.pageSize} ${settings.orientation === 'landscape' ? 'landscape' : ''}`}>
              <iframe
                src={previewUrl}
                title="PDF Preview"
                className="preview-iframe"
              />
            </div>
            <div className="preview-actions">
              <button
                className="btn-primary"
                onClick={handleDownload}
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {showHelp && (
        <div className="help-modal" onClick={() => setShowHelp(false)}>
          <div className="help-content" onClick={(e) => e.stopPropagation()}>
            <div className="help-header">
              <h3>Help & Shortcuts</h3>
              <button
                className="close-btn"
                onClick={() => setShowHelp(false)}
                aria-label="Close help"
              >
                &times;
              </button>
            </div>
            <div className="help-body">
              <div className="help-section">
                <h4>Keyboard Shortcuts</h4>
                <div className="shortcuts-grid">
                  <div className="shortcut">
                    <kbd>Ctrl</kbd> + <kbd>P</kbd>
                    <span>Preview PDF</span>
                  </div>
                  <div className="shortcut">
                    <kbd>Ctrl</kbd> + <kbd>S</kbd>
                    <span>Download PDF</span>
                  </div>
                  <div className="shortcut">
                    <kbd>Ctrl</kbd> + <kbd>N</kbd>
                    <span>Clear all</span>
                  </div>
                  <div className="shortcut">
                    <kbd>Ctrl</kbd> + <kbd>O</kbd>
                    <span>Open file</span>
                  </div>
                </div>
              </div>
              
              <div className="help-section">
                <h4>Features</h4>
                <ul>
                  <li><strong>Markdown Support:</strong> Headers, bold, italic, lists, blockquotes, tables</li>
                  <li><strong>Drag & Drop:</strong> Drop .txt or .md files directly</li>
                  <li><strong>Batch Processing:</strong> Convert multiple files to PDFs in a ZIP</li>
                  <li><strong>Templates:</strong> Pre-built templates for resumes, reports, letters</li>
                  <li><strong>Export Options:</strong> PDF and PNG formats</li>
                  <li><strong>Themes:</strong> Light, dark, and sepia themes</li>
                  <li><strong>Live Preview:</strong> See your PDF before downloading</li>
                </ul>
              </div>
              
              <div className="help-section">
                <h4>Tips</h4>
                <ul>
                  <li>Use templates to get started quickly</li>
                  <li>Adjust margins and line spacing for better readability</li>
                  <li>Enable line numbers for code documents</li>
                  <li>Use batch processing for multiple files</li>
                  <li>Preview before downloading to check formatting</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <a
          href="https://instagram.com/berkindev"
          target="_blank"
          rel="noopener noreferrer"
        >
          Coded by @berkindev
        </a>
      </footer>
    </div>
  )
}
