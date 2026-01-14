/**
 * FinForge Backend Server
 * Loan Document Intelligence Platform
 */

// Load environment variables
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';
import db from './config/database.js';
import * as documentService from './services/documentService.js';
import * as intelligenceService from './services/intelligenceService.js';
import * as hfService from './services/huggingfaceService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// File upload configuration
const UPLOAD_DIR = path.join(__dirname, '../uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and Word documents are allowed.'));
    }
  }
});

// ==========================================
// AUTH ROUTES (Mock Authentication)
// ==========================================

app.post('/api/auth/login', (req, res) => {
  const { username, role } = req.body;
  
  if (!username || !role) {
    return res.status(400).json({ error: 'Username and role are required' });
  }
  
  // Check if user exists
  let user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  
  if (!user) {
    // Create new user
    const userId = `user_${Date.now()}`;
    db.prepare('INSERT INTO users (id, username, role, created_at) VALUES (?, ?, ?, ?)')
      .run(userId, username, role, new Date().toISOString());
    
    user = { id: userId, username, role };
  }
  
  res.json({
    success: true,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    },
    token: `mock_token_${user.id}`
  });
});

// ==========================================
// DOCUMENT ROUTES
// ==========================================

// Upload document
app.post('/api/documents/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const metadata = {
      name: req.body.name || req.file.originalname,
      borrower: req.body.borrower || null,
      region: req.body.region || null
    };
    
    const userId = req.body.userId || 'system';
    
    const docId = documentService.createDocument(req.file, metadata, userId);
    
    res.json({
      success: true,
      documentId: docId,
      message: 'Document uploaded successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Process document
app.post('/api/documents/:id/process', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.body.userId || 'system';
    
    const result = await documentService.processDocument(id, userId);
    
    res.json({
      success: true,
      data: result.loanData,
      confidenceScores: result.confidenceScores
    });
  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all documents
app.get('/api/documents', (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      borrower: req.query.borrower
    };
    
    const documents = documentService.getAllDocuments(filters);
    res.json({ success: true, documents });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get document by ID
app.get('/api/documents/:id', (req, res) => {
  try {
    const { id } = req.params;
    const document = documentService.getDocument(id);
    
    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const loanData = documentService.getLoanData(id);
    const auditLog = documentService.getAuditLog(id);
    
    res.json({
      success: true,
      document,
      loanData: loanData?.data || null,
      confidenceScores: loanData?.confidenceScores || null,
      auditLog
    });
  } catch (error) {
    console.error('Get document error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update loan data
app.put('/api/documents/:id/data', (req, res) => {
  try {
    const { id } = req.params;
    const { loanData, userId } = req.body;
    
    if (!loanData) {
      return res.status(400).json({ error: 'Loan data is required' });
    }
    
    const result = documentService.updateLoanData(id, loanData, userId || 'system');
    
    res.json({
      success: true,
      data: result.loanData,
      confidenceScores: result.confidenceScores
    });
  } catch (error) {
    console.error('Update data error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Approve document
app.post('/api/documents/:id/approve', (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.body.userId || 'system';
    
    documentService.approveDocument(id, userId);
    
    res.json({
      success: true,
      message: 'Document approved successfully'
    });
  } catch (error) {
    console.error('Approve error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Re-run AI processing
app.post('/api/documents/:id/reprocess', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.body.userId || 'system';
    
    // Reset status to processing
    documentService.updateDocumentStatus(id, 'processing');
    
    const result = await documentService.processDocument(id, userId);
    
    res.json({
      success: true,
      data: result.loanData,
      confidenceScores: result.confidenceScores
    });
  } catch (error) {
    console.error('Reprocess error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Export document as JSON
app.get('/api/documents/:id/export/json', (req, res) => {
  try {
    const { id } = req.params;
    const document = documentService.getDocument(id);
    const loanData = documentService.getLoanData(id);
    
    if (!document || !loanData) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    const exportData = {
      document,
      loanData: loanData.data,
      confidenceScores: loanData.confidenceScores,
      exportDate: new Date().toISOString()
    };
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="loan-${id}.json"`);
    res.json(exportData);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message });
  }
});

// === INTELLIGENCE ENDPOINTS ===

// Get document intelligence summary
app.get('/api/documents/:id/intelligence', async (req, res) => {
  try {
    const { id } = req.params;
    const document = documentService.getDocument(id);
    const loanDataRecord = documentService.getLoanData(id);
    
    if (!document || !loanDataRecord) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const loanData = loanDataRecord.data;
    const documentText = document.extractedText || '';

    // Generate commercial summary
    const summary = await intelligenceService.generateCommercialSummary(loanData, documentText);
    
    // Analyze risks
    const riskAnalysis = await intelligenceService.analyzeRisks(loanData);
    
    // Build clause graph
    const clauseGraph = intelligenceService.buildClauseGraph(loanData);

    res.json({
      success: true,
      intelligence: {
        summary,
        risks: riskAnalysis,
        clauseGraph
      }
    });
  } catch (error) {
    console.error('Intelligence generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get negotiation suggestions for a clause
app.post('/api/documents/:id/negotiate-clause', async (req, res) => {
  try {
    const { id } = req.params;
    const { clauseText, clauseType, clauseContext } = req.body;
    
    if (!clauseText || !clauseType) {
      return res.status(400).json({ error: 'clauseText and clauseType are required' });
    }

    const suggestions = await intelligenceService.suggestNegotiationText(
      clauseText,
      clauseType,
      clauseContext || {}
    );

    res.json({
      success: true,
      suggestions
    });
  } catch (error) {
    console.error('Negotiation suggestion error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Analyze change impact
app.post('/api/documents/:id/impact-analysis', async (req, res) => {
  try {
    const { id } = req.params;
    const { clauseId, currentText, newText } = req.body;
    
    if (!clauseId) {
      return res.status(400).json({ error: 'clauseId is required' });
    }

    const loanDataRecord = documentService.getLoanData(id);
    if (!loanDataRecord) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const clauseGraph = intelligenceService.buildClauseGraph(loanDataRecord.data);
    const impact = intelligenceService.analyzeChangeImpact(
      clauseId,
      currentText || '',
      newText || '',
      clauseGraph
    );

    res.json({
      success: true,
      impact
    });
  } catch (error) {
    console.error('Impact analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Explain a specific clause
app.post('/api/documents/:id/explain-clause', async (req, res) => {
  try {
    const { clauseText, clauseType } = req.body;
    
    if (!clauseText) {
      return res.status(400).json({ error: 'clauseText is required' });
    }

    let explanation;
    
    // Try to use Hugging Face AI for explanation
    if (hfService.isHuggingFaceEnabled()) {
      try {
        console.log('🤗 Generating explanation with Hugging Face...');
        const aiExplanation = await hfService.explainClause(clauseText, clauseType);
        
        explanation = {
          summary: aiExplanation,
          purpose: `Defines ${clauseType || 'important terms'} for the loan agreement`,
          keyTerms: extractKeyTermsFromClause(clauseText),
          implications: {
            borrower: 'Sets requirements that must be met to remain in compliance',
            lender: 'Provides protections and remedies in case of non-compliance'
          },
          commonPitfalls: [
            'Ensure all defined terms are clearly understood',
            'Verify deadlines and thresholds are achievable',
            'Consider operational impact of compliance requirements'
          ],
          aiGenerated: true
        };
      } catch (error) {
        console.error('AI explanation failed:', error);
        // Fall through to mock explanation
      }
    }
    
    // Fallback to mock explanation if AI not available or failed
    if (!explanation) {
      explanation = {
        summary: `This ${clauseType || 'clause'} establishes important terms and conditions for the loan agreement.`,
        purpose: 'Defines obligations and protections for both borrower and lender',
        keyTerms: extractKeyTermsFromClause(clauseText),
        implications: {
          borrower: 'Sets requirements that must be met to remain in compliance',
          lender: 'Provides protections and remedies in case of non-compliance'
        },
        commonPitfalls: [
          'Ensure all defined terms are clearly understood',
          'Verify deadlines and thresholds are achievable',
          'Consider operational impact of compliance requirements'
        ]
      };
    }

    res.json({
      success: true,
      explanation
    });
  } catch (error) {
    console.error('Explain clause error:', error);
    res.status(500).json({ error: error.message });
  }
});

// === END INTELLIGENCE ENDPOINTS ===

// Export document as JSON
app.get('/api/documents/:id/export/json', (req, res) => {
  try {
    const { id } = req.params;
    const document = documentService.getDocument(id);
    const loanData = documentService.getLoanData(id);
    
    if (!document || !loanData) {
      return res.status(404).json({ error: 'Document not found' });
    }
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${document.name}.json"`);
    res.send(JSON.stringify(loanData.data, null, 2));
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// DASHBOARD ROUTES
// ==========================================

app.get('/api/dashboard/stats', (req, res) => {
  try {
    const stats = documentService.getDashboardStats();
    res.json({ success: true, stats });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// DEMO DATA ROUTE
// ==========================================

app.get('/api/demo/sample-loan', (req, res) => {
  const sampleLoan = {
    deal: {
      name: 'Acme Corp Senior Credit Facility',
      borrower: 'Acme Corporation Ltd',
      agent: 'JPMorgan Chase Bank, N.A.',
      facility_type: 'Revolving Credit Facility',
      currency: 'USD',
      amount: 250000000,
      maturity_date: '2029-12-31'
    },
    pricing: {
      base_rate: 'SOFR',
      margin_bps: 225,
      floor: 0.0
    },
    parties: {
      borrower: 'Acme Corporation Ltd',
      agent: 'JPMorgan Chase Bank, N.A.',
      lenders: [
        'JPMorgan Chase Bank, N.A.',
        'Bank of America, N.A.',
        'Citibank, N.A.',
        'Wells Fargo Bank, N.A.'
      ]
    },
    covenants: [
      {
        name: 'Maximum Leverage Ratio',
        threshold: '3.5:1.0',
        frequency: 'Quarterly',
        clause: 'The Borrower shall not permit the Leverage Ratio as of the last day of any fiscal quarter to exceed 3.5 to 1.0',
        confidence: 0.92
      },
      {
        name: 'Minimum Interest Coverage Ratio',
        threshold: '3.0:1.0',
        frequency: 'Quarterly',
        clause: 'The Borrower shall maintain an Interest Coverage Ratio of not less than 3.0 to 1.0 as of the last day of any fiscal quarter',
        confidence: 0.89
      },
      {
        name: 'Minimum Liquidity',
        threshold: '$50,000,000',
        frequency: 'Monthly',
        clause: 'The Borrower shall maintain unrestricted cash and Cash Equivalents of not less than $50,000,000 at all times',
        confidence: 0.85
      }
    ],
    reporting_obligations: [
      {
        type: 'Annual Financial Statements',
        frequency: 'Annually',
        deadline: '90 days after fiscal year end',
        clause: 'Audited consolidated financial statements prepared in accordance with GAAP',
        confidence: 0.95
      },
      {
        type: 'Quarterly Financial Statements',
        frequency: 'Quarterly',
        deadline: '45 days after quarter end',
        clause: 'Unaudited consolidated financial statements prepared in accordance with GAAP',
        confidence: 0.93
      },
      {
        type: 'Compliance Certificate',
        frequency: 'Quarterly',
        deadline: 'With financial statements',
        clause: 'Certificate of a Responsible Officer certifying compliance with financial covenants',
        confidence: 0.90
      }
    ],
    audit: {
      created_at: new Date().toISOString(),
      status: 'approved',
      version: 1
    }
  };
  
  res.json({ success: true, data: sampleLoan });
});

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function extractKeyTermsFromClause(clauseText) {
  const terms = [];
  
  // Simple extraction - look for capitalized terms and numbers
  const capitalizedWords = clauseText.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
  const numbers = clauseText.match(/\d+(?:\.\d+)?%?/g) || [];
  
  // Add common loan terms if found
  const commonTerms = ['Borrower', 'Lender', 'Agent', 'Event of Default', 'EBITDA', 'Covenant', 'Maturity'];
  commonTerms.forEach(term => {
    if (clauseText.includes(term)) {
      terms.push(term);
    }
  });
  
  return [...new Set([...terms, ...numbers.slice(0, 3)])];
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'FinForge API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 FinForge Backend Server');
  console.log('================================');
  console.log(`📡 Server running on: http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📊 API endpoint: http://localhost:${PORT}/api`);
  console.log('');
  console.log('📋 AI Mode:', process.env.OPENAI_API_KEY ? 'LLM' : 'Mock (no API key)');
  console.log('================================');
  console.log('');
});

export default app;
