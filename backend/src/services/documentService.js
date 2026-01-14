/**
 * Document Service
 * Handles document upload, text extraction, and processing
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { v4 as uuidv4 } from 'uuid';
import db, { saveDb } from '../config/database.js';
import { extractLoanData, calculateConfidenceScores } from './extractionEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const UPLOAD_DIR = path.join(__dirname, '../../uploads');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Extract text from PDF file
 */
async function extractTextFromPDF(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

/**
 * Extract text from Word file
 */
async function extractTextFromWord(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

/**
 * Extract text from file based on type
 */
export async function extractText(filePath, fileType) {
  try {
    if (fileType === 'application/pdf') {
      return await extractTextFromPDF(filePath);
    } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
               fileType === 'application/msword') {
      return await extractTextFromWord(filePath);
    } else {
      throw new Error('Unsupported file type');
    }
  } catch (error) {
    console.error('Text extraction error:', error);
    throw new Error(`Failed to extract text: ${error.message}`);
  }
}

/**
 * Create a new document record
 */
export function createDocument(fileData, metadata, userId) {
  const docId = uuidv4();
  const now = new Date().toISOString();
  
  db.run(
    `INSERT INTO documents (id, name, borrower, region, file_path, file_type, status, created_at, created_by, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [docId,
     metadata.name || fileData.originalname,
     metadata.borrower || null,
     metadata.region || null,
     fileData.path,
     fileData.mimetype,
     'processing',
     now,
     userId,
     now]
  );
  
  saveDb();
  
  // Log audit
  logAudit(docId, 'document_created', userId, { name: metadata.name });
  
  return docId;
}

/**
 * Process document: extract text and structure data
 */
export async function processDocument(docId, userId) {
  try {
    // Get document
    const result = db.exec('SELECT * FROM documents WHERE id = ?', [docId]);
    if (!result || result.length === 0 || result[0].values.length === 0) {
      throw new Error('Document not found');
    }
    const doc = {
      id: result[0].values[0][0],
      name: result[0].values[0][1],
      borrower: result[0].values[0][2],
      region: result[0].values[0][3],
      file_path: result[0].values[0][4],
      file_type: result[0].values[0][5],
      status: result[0].values[0][6],
      version: result[0].values[0][7],
      created_at: result[0].values[0][8],
      created_by: result[0].values[0][9],
      updated_at: result[0].values[0][10]
    };
    
    // Update status
    updateDocumentStatus(docId, 'extracting');
    
    // Extract text
    const text = await extractText(doc.file_path, doc.file_type);
    
    // Update status
    updateDocumentStatus(docId, 'analyzing');
    
    // Extract structured data
    const metadata = {
      name: doc.name,
      borrower: doc.borrower,
      region: doc.region
    };
    const loanData = await extractLoanData(text, metadata);
    
    // Calculate confidence scores
    const confidenceScores = calculateConfidenceScores(loanData);
    
    // Store loan data
    db.run(
      `INSERT INTO loan_data (document_id, data, confidence_scores)
       VALUES (?, ?, ?)`,
      [docId, JSON.stringify(loanData), JSON.stringify(confidenceScores)]
    );
    
    saveDb();
    
    // Update status to review
    updateDocumentStatus(docId, 'review');
    
    // Log audit
    logAudit(docId, 'document_processed', userId, {
      extraction_method: loanData._metadata?.extraction_method
    });
    
    return { loanData, confidenceScores };
  } catch (error) {
    console.error('Document processing error:', error);
    updateDocumentStatus(docId, 'error');
    logAudit(docId, 'processing_error', userId, { error: error.message });
    throw error;
  }
}

/**
 * Get document by ID
 */
export function getDocument(docId) {
  const result = db.exec('SELECT * FROM documents WHERE id = ?', [docId]);
  if (!result || result.length === 0 || result[0].values.length === 0) return null;
  
  const values = result[0].values[0];
  return {
    id: values[0],
    name: values[1],
    borrower: values[2],
    region: values[3],
    file_path: values[4],
    file_type: values[5],
    status: values[6],
    version: values[7],
    created_at: values[8],
    created_by: values[9],
    updated_at: values[10]
  };
}

/**
 * Get all documents
 */
export function getAllDocuments(filters = {}) {
  let query = 'SELECT * FROM documents';
  const params = [];
  const conditions = [];
  
  if (filters.status) {
    conditions.push('status = ?');
    params.push(filters.status);
  }
  
  if (filters.borrower) {
    conditions.push('borrower LIKE ?');
    params.push(`%${filters.borrower}%`);
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' ORDER BY created_at DESC';
  
  const result = db.exec(query, params);
  if (!result || result.length === 0) return [];
  
  return result[0].values.map(row => ({
    id: row[0],
    name: row[1],
    borrower: row[2],
    region: row[3],
    file_path: row[4],
    file_type: row[5],
    status: row[6],
    version: row[7],
    created_at: row[8],
    created_by: row[9],
    updated_at: row[10]
  }));
}

/**
 * Get loan data for document
 */
export function getLoanData(docId) {
  const result = db.exec('SELECT * FROM loan_data WHERE document_id = ? ORDER BY id DESC LIMIT 1', [docId]);
  if (!result || result.length === 0 || result[0].values.length === 0) return null;
  
  const values = result[0].values[0];
  return {
    data: JSON.parse(values[2]),
    confidenceScores: JSON.parse(values[3])
  };
}

/**
 * Update loan data
 */
export function updateLoanData(docId, loanData, userId) {
  const confidenceScores = calculateConfidenceScores(loanData);
  
  db.run(
    `INSERT INTO loan_data (document_id, data, confidence_scores)
     VALUES (?, ?, ?)`,
    [docId, JSON.stringify(loanData), JSON.stringify(confidenceScores)]
  );
  
  // Update document timestamp
  db.run(
    'UPDATE documents SET updated_at = ? WHERE id = ?',
    [new Date().toISOString(), docId]
  );
  
  saveDb();
  
  logAudit(docId, 'data_updated', userId, {});
  
  return { loanData, confidenceScores };
}

/**
 * Update document status
 */
export function updateDocumentStatus(docId, status) {
  db.run(
    'UPDATE documents SET status = ?, updated_at = ? WHERE id = ?',
    [status, new Date().toISOString(), docId]
  );
  saveDb();
}

/**
 * Approve document
 */
export function approveDocument(docId, userId) {
  const doc = getDocument(docId);
  if (!doc) throw new Error('Document not found');
  
  const newVersion = doc.version + 1;
  
  db.run(
    'UPDATE documents SET status = ?, version = ?, updated_at = ? WHERE id = ?',
    ['approved', newVersion, new Date().toISOString(), docId]
  );
  
  saveDb();
  
  logAudit(docId, 'document_approved', userId, { version: newVersion });
}

/**
 * Get audit log for document
 */
export function getAuditLog(docId) {
  const result = db.exec('SELECT * FROM audit_log WHERE document_id = ? ORDER BY timestamp DESC', [docId]);
  if (!result || result.length === 0) return [];
  
  return result[0].values.map(row => ({
    id: row[0],
    document_id: row[1],
    action: row[2],
    user: row[3],
    details: row[4],
    timestamp: row[5]
  }));
}

/**
 * Log audit event
 */
function logAudit(docId, action, userId, details = {}) {
  db.run(
    `INSERT INTO audit_log (document_id, action, user, details, timestamp)
     VALUES (?, ?, ?, ?, ?)`,
    [docId, action, userId, JSON.stringify(details), new Date().toISOString()]
  );
  saveDb();
}

/**
 * Get dashboard statistics
 */
export function getDashboardStats() {
  const totalResult = db.exec('SELECT COUNT(*) as count FROM documents');
  const total = totalResult.length > 0 ? totalResult[0].values[0][0] : 0;
  
  const reviewResult = db.exec('SELECT COUNT(*) as count FROM documents WHERE status = ?', ['review']);
  const inReview = reviewResult.length > 0 ? reviewResult[0].values[0][0] : 0;
  
  const approvedResult = db.exec('SELECT COUNT(*) as count FROM documents WHERE status = ?', ['approved']);
  const approved = approvedResult.length > 0 ? approvedResult[0].values[0][0] : 0;
  
  const processingResult = db.exec('SELECT COUNT(*) as count FROM documents WHERE status IN (?, ?)', ['processing', 'extracting']);
  const processing = processingResult.length > 0 ? processingResult[0].values[0][0] : 0;
  
  return {
    total,
    inReview,
    approved,
    processing
  };
}
