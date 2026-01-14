# FinForge - Loan Document Intelligence Platform

> **LMA Edge Hackathon 2026** | Transform static loan agreements into living digital objects

[![Status](https://img.shields.io/badge/status-demo--ready-green)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

## 🎯 Problem Statement

**Loan agreements are stuck in the past.**

- Legal PDFs cannot be consumed by systems
- No automation for trading, compliance, or monitoring
- Manual data extraction is error-prone and slow
- ESG and covenant tracking require human review

**FinForge solves this by transforming unstructured loan documents into machine-readable, structured digital assets.**

---

## ✨ Features

### Core Capabilities

- 📄 **Document Upload** - PDF and Word document support
- 🤖 **AI Extraction** - LLM-based parsing with mock fallback
- 👁️ **Human-in-the-Loop** - Split-screen review and correction
- 📊 **Confidence Scoring** - Per-field extraction confidence
- ✅ **Approval Workflow** - Version control and audit trail
- 💾 **Export & API** - JSON/CSV export and REST API access

### Extracted Data

- **Deal Summary**: Name, borrower, agent, facility type, amount, maturity
- **Pricing Terms**: Base rate, margin, floor
- **Parties**: Borrower, agent, lender syndicate
- **Financial Covenants**: Thresholds, frequency, clause references
- **Reporting Obligations**: Deliverables, deadlines, frequency

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       Frontend (React)                       │
│  Login | Dashboard | Upload | Processing | Review | Detail  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   Backend API (Node.js/Express)              │
│                                                               │
│  ┌────────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │ Document       │  │ AI           │  │ Export &        │ │
│  │ Service        │→ │ Extraction   │→ │ API Layer       │ │
│  └────────────────┘  │ Engine       │  └─────────────────┘ │
│                      └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              Storage (SQLite + Local Files)                  │
│    documents | loan_data | audit_log | users                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Git**

### Installation

```bash
# Clone the repository
cd FinForge

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Configuration

```bash
# Backend configuration
cd backend
cp .env.example .env

# Optional: Add OpenAI API key for real AI extraction
# If not provided, uses intelligent mock extraction
# OPENAI_API_KEY=sk-your-key-here
```

### Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

### Seed Sample Data

```bash
cd backend
npm run seed
```

This creates:
- 3 sample users (john.analyst, sarah.legal, mike.ops)
- 2 pre-processed loan documents with full data
- Audit trails

---

## 📖 User Guide

### 1. Login
- Enter any username
- Select role: Credit Analyst, Legal, or Operations
- No password required (demo mode)

### 2. Dashboard
- View document statistics
- Filter by status: All, Review, Approved, Processing
- Click "New Document" to upload

### 3. Upload Document
- Drag & drop PDF or Word file (max 10MB)
- Enter deal name (required)
- Add optional metadata: borrower, region
- Click "Process Document"

### 4. Processing Screen
- Watch animated pipeline stages:
  - Uploading
  - Extracting Text
  - Understanding Clauses
  - Structuring Data
- Automatically navigates to review when complete

### 5. Review Screen (Split View)
**Left Panel:** Document preview with highlighted clauses

**Right Panel:** Editable structured fields grouped by:
- **Deal Summary**: Basic facility information
- **Pricing**: Interest rate terms
- **Parties**: Borrower, agent, lenders
- **Covenants**: Financial covenant table (editable, add/remove)
- **Reporting**: Reporting obligations

**Each field shows:**
- Extracted value
- Confidence score (High/Medium/Low)
- Source clause reference

**Actions:**
- Edit any value directly
- Add/remove covenants
- Save changes
- Re-run AI extraction
- Approve & Publish

### 6. Loan Detail Screen
- **Overview**: Key deal information and parties
- **JSON View**: Full structured data
- **Covenants Tab**: Covenant table
- **Audit Trail**: Complete history with timestamps
- **Export**: Download as JSON

---

## 🤖 AI Extraction

### Mock Mode (Default)
When no OpenAI API key is provided, FinForge uses an intelligent mock extractor:

- Pattern-based entity extraction
- Realistic confidence scores
- Clause reference detection
- Sample covenants and reporting obligations

### LLM Mode (Optional)
Add OpenAI API key to `.env`:
```bash
OPENAI_API_KEY=sk-your-key-here
```

The extraction engine automatically switches to GPT-4 based parsing.

---

## 📊 API Documentation

### Base URL
```
http://localhost:3001/api
```

### Endpoints

#### Authentication
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "john.analyst",
  "role": "Credit Analyst"
}
```

#### Upload Document
```http
POST /api/documents/upload
Content-Type: multipart/form-data

file: <PDF or DOCX>
name: "Deal Name"
borrower: "Borrower Name"
region: "North America"
userId: "user_1"
```

#### Get All Documents
```http
GET /api/documents
GET /api/documents?status=approved
GET /api/documents?borrower=TechCorp
```

#### Get Document Details
```http
GET /api/documents/{id}

Response:
{
  "success": true,
  "document": {...},
  "loanData": {...},
  "confidenceScores": {...},
  "auditLog": [...]
}
```

#### Process Document
```http
POST /api/documents/{id}/process
Content-Type: application/json

{
  "userId": "user_1"
}
```

#### Update Loan Data
```http
PUT /api/documents/{id}/data
Content-Type: application/json

{
  "loanData": {...},
  "userId": "user_1"
}
```

#### Approve Document
```http
POST /api/documents/{id}/approve
Content-Type: application/json

{
  "userId": "user_1"
}
```

#### Export as JSON
```http
GET /api/documents/{id}/export/json
```

#### Dashboard Stats
```http
GET /api/dashboard/stats

Response:
{
  "success": true,
  "stats": {
    "total": 10,
    "inReview": 3,
    "approved": 5,
    "processing": 2
  }
}
```

---

## 📐 Data Model

### Loan Schema
```json
{
  "deal": {
    "name": "string",
    "borrower": "string",
    "agent": "string",
    "facility_type": "string",
    "currency": "string",
    "amount": "number",
    "maturity_date": "YYYY-MM-DD"
  },
  "pricing": {
    "base_rate": "string",
    "margin_bps": "number",
    "floor": "number"
  },
  "parties": {
    "borrower": "string",
    "agent": "string",
    "lenders": ["string"]
  },
  "covenants": [
    {
      "name": "string",
      "threshold": "string",
      "frequency": "string",
      "clause": "string",
      "confidence": "number (0-1)"
    }
  ],
  "reporting_obligations": [
    {
      "type": "string",
      "frequency": "string",
      "deadline": "string",
      "clause": "string",
      "confidence": "number (0-1)"
    }
  ],
  "audit": {
    "created_at": "ISO8601",
    "status": "draft | review | approved",
    "version": "number"
  }
}
```

---

## 🎬 Demo Mode

### Pre-loaded Documents
The seed script creates 2 fully processed loans:
1. **TechCorp Senior Secured Credit Facility** - Approved, $500M Term Loan
2. **Global Energy Solutions Revolving Credit** - In Review, $300M Revolver

### Sample Users
- `john.analyst` (Credit Analyst)
- `sarah.legal` (Legal)
- `mike.ops` (Operations)

### Demo Flow
1. Login as any sample user
2. View pre-loaded documents in dashboard
3. Upload a new document (use any PDF)
4. Watch AI processing
5. Review and edit extracted data
6. Approve and export as JSON

---

## 🧪 Testing

### Manual Testing Checklist
- [ ] User login with different roles
- [ ] Document upload (PDF and DOCX)
- [ ] Processing pipeline completes
- [ ] Review screen displays all tabs
- [ ] Edit and save loan data
- [ ] Add/remove covenants
- [ ] Approve document workflow
- [ ] Export JSON download
- [ ] Dashboard statistics update
- [ ] Audit log records actions

### API Testing with cURL
```bash
# Health check
curl http://localhost:3001/api/health

# Get all documents
curl http://localhost:3001/api/documents

# Get sample loan data
curl http://localhost:3001/api/demo/sample-loan
```

---

## 🛠️ Development

### Project Structure
```
FinForge/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # SQLite setup
│   │   ├── services/
│   │   │   ├── documentService.js   # Document CRUD
│   │   │   └── extractionEngine.js  # AI extraction
│   │   ├── scripts/
│   │   │   └── seedData.js          # Sample data
│   │   └── server.js                # Express app
│   ├── data/                        # SQLite database
│   ├── uploads/                     # Uploaded files
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Header.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Upload.jsx
    │   │   ├── Processing.jsx
    │   │   ├── Review.jsx            # Split-screen review
    │   │   └── LoanDetail.jsx
    │   ├── utils/
    │   │   └── api.js                # API client
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

### Tech Stack
**Backend:**
- Node.js + Express
- SQLite (better-sqlite3)
- pdf-parse (PDF extraction)
- mammoth (Word extraction)
- multer (file upload)

**Frontend:**
- React 18
- React Router DOM
- Vite (build tool)
- Lucide React (icons)

---

## 🚢 Deployment

### Production Build

**Backend:**
```bash
cd backend
NODE_ENV=production npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Deploy dist/ folder to static hosting
```

### Environment Variables

**Backend (.env):**
```bash
PORT=3001
NODE_ENV=production
OPENAI_API_KEY=sk-xxx  # Optional
DB_PATH=./data/finforge.db
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

**Frontend (.env):**
```bash
VITE_API_URL=https://your-api-domain.com/api
```

### Docker (Optional)

Create `Dockerfile` for containerized deployment:
```dockerfile
# Backend
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --production
COPY backend/ ./
EXPOSE 3001
CMD ["npm", "start"]
```

---

## 🎯 Hackathon Evaluation Criteria

### ✅ Completeness
- [x] Full-stack web application
- [x] Document upload and processing
- [x] AI extraction (with fallback)
- [x] Human-in-the-loop review
- [x] Export and API access
- [x] Demo-ready with sample data

### ✅ Technical Excellence
- [x] Clean architecture (services, routing, state management)
- [x] RESTful API design
- [x] Structured data schema
- [x] Confidence scoring
- [x] Audit trail
- [x] Error handling

### ✅ User Experience
- [x] Intuitive navigation
- [x] Split-screen review interface
- [x] Real-time processing feedback
- [x] Role-based access
- [x] Responsive design
- [x] Clear visual hierarchy

### ✅ Innovation
- [x] PDF → JSON transformation pipeline
- [x] Confidence-based extraction
- [x] Clause reference mapping
- [x] Living digital objects
- [x] API-first design

---

## 📝 Future Enhancements

### Phase 2 Features
- [ ] Real OCR for scanned documents
- [ ] Multi-language support
- [ ] Advanced clause comparison
- [ ] ESG scoring integration
- [ ] Real-time collaboration
- [ ] Excel export with formatting
- [ ] GraphQL API
- [ ] Webhook notifications

### Enterprise Features
- [ ] SSO authentication (SAML, OAuth)
- [ ] Role-based permissions (RBAC)
- [ ] Bulk document processing
- [ ] Advanced search and filtering
- [ ] Document versioning and comparison
- [ ] Integration with loan systems
- [ ] Analytics dashboard
- [ ] Mobile app

---

## 🤝 Contributing

This is a hackathon project. For questions or collaboration:
- Email: team@finforge.ai
- Demo: [Live Demo Link]

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

- **LMA (Loan Market Association)** for hosting the hackathon
- **OpenAI** for GPT-4 API (optional integration)
- **React & Node.js communities** for excellent documentation

---

## 📞 Support

### Quick Links
- 📚 [API Documentation](#api-documentation)
- 🎬 [Demo Mode](#demo-mode)
- 🐛 [Issue Tracker](https://github.com/finforge/issues)

### Common Issues

**Q: Upload fails**
- Check file size (max 10MB)
- Verify file type (PDF, DOC, DOCX)
- Ensure backend is running

**Q: Processing takes too long**
- Mock extraction: ~10 seconds
- With LLM: 20-30 seconds
- Check network connectivity

**Q: Confidence scores low**
- Review document quality
- Try re-processing
- Manual correction available

---

**Built with ❤️ for LMA Edge Hackathon 2026**

Transform static PDFs into living digital assets. 🚀
