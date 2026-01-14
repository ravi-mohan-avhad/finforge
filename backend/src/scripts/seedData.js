/**
 * Seed Database with Sample Data
 */

import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create sample users
const users = [
  { id: 'user_1', username: 'john.analyst', role: 'Credit Analyst' },
  { id: 'user_2', username: 'sarah.legal', role: 'Legal' },
  { id: 'user_3', username: 'mike.ops', role: 'Operations' }
];

// Sample loan data
const sampleLoans = [
  {
    deal: {
      name: 'TechCorp Senior Secured Credit Facility',
      borrower: 'TechCorp Industries Inc.',
      agent: 'JPMorgan Chase Bank, N.A.',
      facility_type: 'Term Loan',
      currency: 'USD',
      amount: 500000000,
      maturity_date: '2030-06-30'
    },
    pricing: {
      base_rate: 'SOFR',
      margin_bps: 275,
      floor: 0.5
    },
    parties: {
      borrower: 'TechCorp Industries Inc.',
      agent: 'JPMorgan Chase Bank, N.A.',
      lenders: [
        'JPMorgan Chase Bank, N.A.',
        'Bank of America, N.A.',
        'Citibank, N.A.',
        'Goldman Sachs Bank USA'
      ]
    },
    covenants: [
      {
        name: 'Maximum Total Leverage Ratio',
        threshold: '4.0:1.0',
        frequency: 'Quarterly',
        clause: 'The Borrower shall not permit the Total Leverage Ratio to exceed 4.0 to 1.0 as of the last day of any fiscal quarter',
        confidence: 0.92
      },
      {
        name: 'Minimum EBITDA',
        threshold: '$75,000,000',
        frequency: 'Quarterly',
        clause: 'The Borrower shall maintain EBITDA of not less than $75,000,000 for any period of four consecutive fiscal quarters',
        confidence: 0.88
      }
    ],
    reporting_obligations: [
      {
        type: 'Annual Financial Statements',
        frequency: 'Annually',
        deadline: '90 days after fiscal year end',
        clause: 'Audited consolidated financial statements',
        confidence: 0.95
      },
      {
        type: 'Compliance Certificate',
        frequency: 'Quarterly',
        deadline: 'With quarterly statements',
        clause: 'Officer certificate demonstrating covenant compliance',
        confidence: 0.90
      }
    ],
    audit: {
      created_at: new Date('2025-12-15').toISOString(),
      status: 'approved',
      version: 2
    }
  },
  {
    deal: {
      name: 'Global Energy Solutions Revolving Credit',
      borrower: 'Global Energy Solutions Ltd',
      agent: 'Bank of America, N.A.',
      facility_type: 'Revolving Credit Facility',
      currency: 'USD',
      amount: 300000000,
      maturity_date: '2029-03-31'
    },
    pricing: {
      base_rate: 'SOFR',
      margin_bps: 200,
      floor: 0.0
    },
    parties: {
      borrower: 'Global Energy Solutions Ltd',
      agent: 'Bank of America, N.A.',
      lenders: [
        'Bank of America, N.A.',
        'Wells Fargo Bank, N.A.',
        'Morgan Stanley Senior Funding'
      ]
    },
    covenants: [
      {
        name: 'Maximum Leverage Ratio',
        threshold: '3.25:1.0',
        frequency: 'Quarterly',
        clause: 'Consolidated Total Debt to EBITDA ratio shall not exceed 3.25 to 1.0',
        confidence: 0.91
      },
      {
        name: 'Minimum Interest Coverage Ratio',
        threshold: '3.5:1.0',
        frequency: 'Quarterly',
        clause: 'EBITDA to Interest Expense ratio shall be at least 3.5 to 1.0',
        confidence: 0.87
      }
    ],
    reporting_obligations: [
      {
        type: 'Monthly Borrowing Base Certificate',
        frequency: 'Monthly',
        deadline: '15 days after month end',
        clause: 'Certificate detailing eligible receivables and inventory',
        confidence: 0.92
      }
    ],
    audit: {
      created_at: new Date('2026-01-05').toISOString(),
      status: 'review',
      version: 1
    }
  }
];

function seedDatabase() {
  try {
    console.log('🌱 Seeding database...');

    // Insert users
    const userStmt = db.prepare(`
      INSERT OR IGNORE INTO users (id, username, role, created_at)
      VALUES (?, ?, ?, ?)
    `);

    users.forEach(user => {
      userStmt.run(user.id, user.username, user.role, new Date().toISOString());
    });
    console.log(`✅ Inserted ${users.length} users`);

    // Insert sample documents
    sampleLoans.forEach((loan, index) => {
      const docId = `doc_sample_${index + 1}`;
      const now = loan.audit.created_at;
      const userId = users[index % users.length].id;

      // Insert document
      const docStmt = db.prepare(`
        INSERT OR REPLACE INTO documents (id, name, borrower, region, file_path, file_type, status, version, created_at, created_by, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      docStmt.run(
        docId,
        loan.deal.name,
        loan.deal.borrower,
        'North America',
        `/uploads/sample_${index + 1}.pdf`,
        'application/pdf',
        loan.audit.status,
        loan.audit.version,
        now,
        userId,
        now
      );

      // Insert loan data
      const loanStmt = db.prepare(`
        INSERT OR REPLACE INTO loan_data (document_id, data, confidence_scores)
        VALUES (?, ?, ?)
      `);

      const confidenceScores = {
        deal: {
          name: 0.92,
          borrower: 0.95,
          agent: 0.90,
          facility_type: 0.88,
          currency: 0.95,
          amount: 0.93,
          maturity_date: 0.89
        },
        pricing: {
          base_rate: 0.92,
          margin_bps: 0.90,
          floor: 0.85
        },
        parties: {
          borrower: 0.95,
          agent: 0.90,
          lenders: 0.87
        }
      };

      loanStmt.run(
        docId,
        JSON.stringify(loan),
        JSON.stringify(confidenceScores)
      );

      // Insert audit log
      const auditStmt = db.prepare(`
        INSERT INTO audit_log (document_id, action, user, details, timestamp)
        VALUES (?, ?, ?, ?, ?)
      `);

      auditStmt.run(
        docId,
        'document_created',
        userId,
        JSON.stringify({ name: loan.deal.name }),
        now
      );

      auditStmt.run(
        docId,
        'document_processed',
        userId,
        JSON.stringify({ extraction_method: 'mock' }),
        new Date(new Date(now).getTime() + 60000).toISOString()
      );

      if (loan.audit.status === 'approved') {
        auditStmt.run(
          docId,
          'document_approved',
          userId,
          JSON.stringify({ version: loan.audit.version }),
          new Date(new Date(now).getTime() + 120000).toISOString()
        );
      }
    });

    console.log(`✅ Inserted ${sampleLoans.length} sample loan documents`);
    console.log('');
    console.log('✨ Database seeding complete!');
    console.log('');
    console.log('Sample users:');
    users.forEach(u => console.log(`  - ${u.username} (${u.role})`));
    console.log('');

  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
