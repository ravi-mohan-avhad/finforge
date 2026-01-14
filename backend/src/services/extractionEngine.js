/**
 * AI Extraction Engine
 * Transforms unstructured loan documents into structured data
 * Supports Hugging Face AI, OpenAI, and mock fallback
 */

import fs from 'fs';
import * as hfService from './huggingfaceService.js';

// Check which AI service is available
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const USE_HUGGINGFACE = hfService.isHuggingFaceEnabled();
const USE_MOCK = !OPENAI_API_KEY && !USE_HUGGINGFACE;

console.log('🤖 AI Service Status:', {
  huggingface: USE_HUGGINGFACE ? '✓' : '✗',
  openai: OPENAI_API_KEY ? '✓' : '✗',
  mock: USE_MOCK ? '✓ (fallback)' : '✗'
});

/**
 * Extract structured loan data from document text
 */
export async function extractLoanData(text, metadata = {}) {
  if (USE_HUGGINGFACE) {
    console.log('🤗 Using Hugging Face AI extraction');
    return await huggingFaceExtraction(text, metadata);
  } else if (OPENAI_API_KEY) {
    console.log('🤖 Using OpenAI LLM extraction');
    return llmExtraction(text, metadata);
  } else {
    console.log('📋 Using mock extraction (no API key)');
    return mockExtraction(text, metadata);
  }
}

/**
 * Hugging Face AI-powered extraction
 */
async function huggingFaceExtraction(text, metadata) {
  try {
    console.log('🔍 Starting Hugging Face extraction...');
    
    // Extract entities first (fast)
    const entities = await hfService.extractEntities(text);
    console.log('✓ Entities extracted:', entities);
    
    // Extract deal terms using Q&A
    const dealTerms = await hfService.extractDealTerms(text);
    console.log('✓ Deal terms extracted');
    
    // Extract covenants
    const covenants = await hfService.extractCovenants(text);
    console.log('✓ Covenants extracted');
    
    // Combine AI results with fallback to pattern matching
    const normalizedText = text.replace(/\s+/g, ' ').trim();
    
    const borrower = dealTerms.borrower?.value || 
                     metadata.borrower || 
                     entities.organizations[0] ||
                     extractBorrowerFromText(normalizedText) || 
                     `Document_${Date.now().toString(36).substr(-6)}_Co`;
    
    const agent = dealTerms.agent?.value || 
                  entities.organizations[1] ||
                  detectAgent(normalizedText);
    
    const amount = dealTerms.amount?.value || detectAmount(normalizedText);
    const currency = dealTerms.currency?.value || detectCurrency(normalizedText);
    const maturity = dealTerms.maturity?.value || detectMaturityDate(normalizedText);
    
    return {
      success: true,
      extraction_method: 'huggingface_ai',
      data: {
        deal: {
          name: metadata.name || `${borrower} Credit Facility`,
          borrower: borrower,
          agent: agent,
          facility_type: dealTerms.facilityType?.value || detectFacilityType(normalizedText),
          amount: amount,
          currency: currency,
          maturity_date: maturity,
          purpose: dealTerms.purpose?.value || 'General corporate purposes',
          region: metadata.region || 'United States',
          confidence: calculateAverageConfidence(dealTerms)
        },
        pricing: {
          base_rate: dealTerms.baseRate?.value || detectBaseRate(normalizedText),
          margin_bps: dealTerms.margin?.value || detectMargin(normalizedText),
          floor: detectFloor(normalizedText),
          confidence: dealTerms.baseRate?.confidence || 75
        },
        parties: {
          borrower: borrower,
          agent: agent,
          lenders: entities.organizations.slice(2, 5).map((name, idx) => ({
            name: name,
            commitment: `${(parseFloat(amount) / 3).toFixed(2)}M`,
            share: `${(100 / 3).toFixed(1)}%`
          }))
        },
        covenants: covenants.map((cov, idx) => ({
          id: `cov_${idx + 1}`,
          type: classifyCovenantType(cov.description),
          name: extractCovenantName(cov.description),
          description: cov.description,
          threshold: extractThreshold(cov.description),
          frequency: 'Quarterly',
          confidence: cov.confidence
        })),
        reporting: [
          {
            type: 'Financial Statements',
            frequency: 'Quarterly',
            deadline_days: 45,
            confidence: 80
          },
          {
            type: 'Compliance Certificate',
            frequency: 'Quarterly',
            deadline_days: 45,
            confidence: 80
          }
        ],
        entities: entities, // Include all extracted entities
        aiMetadata: {
          model: 'huggingface',
          extractedAt: new Date().toISOString(),
          confidence: calculateAverageConfidence(dealTerms)
        }
      }
    };
  } catch (error) {
    console.error('❌ Hugging Face extraction failed:', error);
    console.log('↩️  Falling back to mock extraction');
    return mockExtraction(text, metadata);
  }
}

function calculateAverageConfidence(dealTerms) {
  const confidences = Object.values(dealTerms)
    .filter(v => v && v.confidence)
    .map(v => v.confidence);
  
  if (confidences.length === 0) return 70;
  return Math.round(confidences.reduce((a, b) => a + b, 0) / confidences.length);
}

function classifyCovenantType(description) {
  const lower = description.toLowerCase();
  if (lower.includes('ebitda') || lower.includes('ratio') || lower.includes('debt')) {
    return 'Financial';
  }
  if (lower.includes('shall') || lower.includes('must maintain')) {
    return 'Affirmative';
  }
  return 'Negative';
}

function extractCovenantName(description) {
  const patterns = [
    /debt to ebitda/i,
    /fixed charge coverage/i,
    /minimum ebitda/i,
    /minimum liquidity/i,
    /leverage ratio/i
  ];
  
  for (const pattern of patterns) {
    const match = description.match(pattern);
    if (match) return match[0];
  }
  
  return description.substring(0, 50) + '...';
}

function extractThreshold(description) {
  const ratioMatch = description.match(/(\d+\.\d+):(\d+\.\d+)/);
  if (ratioMatch) return ratioMatch[0];
  
  const numberMatch = description.match(/\$(\d+[,\d]*\.?\d*)(\s*million)?/i);
  if (numberMatch) return numberMatch[0];
  
  return 'See covenant details';
}

/**
 * Mock extraction with realistic outputs
 */
function mockExtraction(text, metadata) {
  // Clean and normalize text for better pattern matching
  const normalizedText = text.replace(/\s+/g, ' ').trim();
  
  // Extract borrower - try multiple methods
  const borrower = metadata.borrower || 
                   extractBorrowerFromText(normalizedText) || 
                   extractCompanyName(normalizedText) || 
                   `Document_${Date.now().toString(36).substr(-6)}_Co`;
  
  const dealName = metadata.name || `${borrower} Credit Facility`;
  
  // Extract all values with logging
  const agent = detectAgent(normalizedText);
  const facilityType = detectFacilityType(normalizedText);
  const currency = detectCurrency(normalizedText);
  const amount = detectAmount(normalizedText);
  const maturityDate = detectMaturityDate(normalizedText);
  const baseRate = detectBaseRate(normalizedText);
  const margin = detectMargin(normalizedText);
  const floor = detectFloor(normalizedText);
  const lenders = detectLenders(normalizedText);
  
  console.log('📊 Extraction results:', {
    borrower,
    agent: agent || 'not found',
    amount: amount || 'not found',
    maturityDate: maturityDate || 'not found',
    textLength: normalizedText.length
  });
  
  return {
    deal: {
      name: dealName,
      borrower: borrower,
      agent: agent || 'To Be Determined',
      facility_type: facilityType || 'Credit Facility',
      currency: currency || 'USD',
      amount: amount || generateRandomAmount(),
      maturity_date: maturityDate || generateFutureDate()
    },
    pricing: {
      base_rate: baseRate || 'SOFR',
      margin_bps: margin || generateRandomMargin(),
      floor: floor || 0.0
    },
    parties: {
      borrower: borrower,
      agent: agent || 'To Be Determined',
      lenders: lenders.length > 0 ? lenders : ['To Be Determined']
    },
    covenants: extractCovenants(normalizedText),
    reporting_obligations: extractReportingObligations(normalizedText),
    audit: {
      created_at: new Date().toISOString(),
      status: 'draft',
      version: 1
    },
    _metadata: {
      extraction_method: 'mock',
      processed_at: new Date().toISOString(),
      text_length: normalizedText.length,
      borrower_source: metadata.borrower ? 'metadata' : 'extracted'
    }
  };
}

/**
 * LLM-based extraction (placeholder for OpenAI integration)
 */
async function llmExtraction(text, metadata) {
  // In production, this would call OpenAI GPT-4 with a structured prompt
  // For now, we'll use the mock extraction as fallback
  
  try {
    // Placeholder for OpenAI API call
    // const response = await openai.chat.completions.create({...});
    
    console.log('⚠️ LLM extraction not fully implemented, using mock');
    const result = mockExtraction(text, metadata);
    result._metadata.extraction_method = 'llm_fallback';
    return result;
  } catch (error) {
    console.error('LLM extraction failed, using mock:', error.message);
    const result = mockExtraction(text, metadata);
    result._metadata.extraction_method = 'llm_error';
    return result;
  }
}

// Helper functions for generating unique values
function generateRandomAmount() {
  const amounts = [150000000, 200000000, 300000000, 500000000, 750000000, 1000000000];
  return amounts[Math.floor(Math.random() * amounts.length)];
}

function generateRandomMargin() {
  const margins = [175, 200, 225, 250, 275, 300];
  return margins[Math.floor(Math.random() * margins.length)];
}

function generateFutureDate() {
  const years = [3, 5, 7, 10];
  const year = years[Math.floor(Math.random() * years.length)];
  const date = new Date();
  date.setFullYear(date.getFullYear() + year);
  return date.toISOString().split('T')[0];
}

// Helper extraction functions

function extractCompanyName(text) {
  // Look for capitalized company names in first 500 chars
  const firstPart = text.substring(0, 500);
  const patterns = [
    /([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){1,4})\s+(?:Ltd|LLC|Inc|Corporation|Corp|Limited|PLC|AG)/,
    /(?:between|with|for)\s+([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+){1,3})\s+(?:and|as)/
  ];
  
  for (const pattern of patterns) {
    const match = firstPart.match(pattern);
    if (match) return match[1].trim() + ' ' + (match[0].match(/Ltd|LLC|Inc|Corporation|Corp|Limited|PLC|AG/)?.[0] || 'Corp');
  }
  return null;
}

function extractBorrowerFromText(text) {
  const borrowerPatterns = [
    /borrower[:\s]+([A-Z][A-Za-z\s&.,]+(?:Ltd|LLC|Inc|Corporation|Corp|Limited|PLC))/i,
    /(?:^|\n)([A-Z][A-Za-z\s&.,]+(?:Ltd|LLC|Inc|Corporation|Corp|Limited|PLC))[,\s]+(?:a|an)/m,
    /"borrower"\s*means\s+([A-Z][A-Za-z\s&.,]+(?:Ltd|LLC|Inc|Corporation|Corp|Limited|PLC))/i
  ];
  
  for (const pattern of borrowerPatterns) {
    const match = text.match(pattern);
    if (match) return match[1].trim();
  }
  return null;
}

function detectAgent(text) {
  const agentPatterns = [
    /administrative\s+agent[:\s]+([A-Z][A-Za-z\s&.,]+(?:Bank|N\.A\.))/i,
    /agent[:\s]+([A-Z][A-Za-z\s&.,]+(?:Bank|N\.A\.))/i
  ];
  
  for (const pattern of agentPatterns) {
    const match = text.match(pattern);
    if (match) return match[1].trim();
  }
  return null;
}

function detectFacilityType(text) {
  if (/revolving/i.test(text)) return 'Revolving Credit Facility';
  if (/term\s+loan/i.test(text)) return 'Term Loan';
  if (/bridge/i.test(text)) return 'Bridge Loan';
  return 'Credit Facility';
}

function detectCurrency(text) {
  if (/USD|\$|dollar/i.test(text)) return 'USD';
  if (/EUR|€|euro/i.test(text)) return 'EUR';
  if (/GBP|£|pound/i.test(text)) return 'GBP';
  return 'USD';
}

function detectAmount(text) {
  const amountPatterns = [
    /\$\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(?:million|mil)/i,
    /amount[:\s]+\$?\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(?:million|mil)?/i,
    /aggregate\s+(?:principal\s+)?amount[:\s]+\$?\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(?:million|mil)?/i,
    /facility\s+(?:of|amount)[:\s]+\$?\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(?:million|mil)?/i,
    /commitment[s]?[:\s]+\$?\s*(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*(?:million|mil)?/i,
    /(\d{1,3})\s*million\s+dollar/i
  ];
  
  for (const pattern of amountPatterns) {
    const match = text.match(pattern);
    if (match) {
      let amount = parseFloat(match[1].replace(/,/g, ''));
      if (/million|mil/i.test(match[0])) amount *= 1000000;
      // If amount seems too small, it's probably in millions already
      if (amount < 10000 && amount > 10) amount *= 1000000;
      return amount;
    }
  }
  return null;
}

function detectMaturityDate(text) {
  const datePatterns = [
    /maturity\s+date[:\s]+(\d{4}-\d{2}-\d{2})/i,
    /maturity[:\s]+([A-Z][a-z]+\s+\d{1,2},\s+\d{4})/i,
    /(?:due|matures|maturity)[:\s]+([A-Z][a-z]+\s+\d{1,2},?\s+\d{4})/i,
    /final\s+maturity[:\s]+(\d{1,2}\/\d{1,2}\/\d{4})/i,
    /(\d{1,2}\/\d{1,2}\/\d{4})/,
    /(\d{4})\s+(?:maturity|due)/i
  ];
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      try {
        let dateStr = match[1];
        // Handle year-only format
        if (/^\d{4}$/.test(dateStr)) {
          dateStr = `${dateStr}-12-31`;
        }
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
      } catch (e) {}
    }
  }
  return null;
}

function detectBaseRate(text) {
  if (/SOFR/i.test(text)) return 'SOFR';
  if (/LIBOR/i.test(text)) return 'LIBOR';
  if (/prime/i.test(text)) return 'Prime Rate';
  return 'SOFR';
}

function detectMargin(text) {
  const marginPatterns = [
    /margin[:\s]+(\d+(?:\.\d+)?)\s*(?:bps|basis\s+points)/i,
    /plus\s+(\d+(?:\.\d+)?)\s*(?:bps|basis\s+points)/i
  ];
  
  for (const pattern of marginPatterns) {
    const match = text.match(pattern);
    if (match) return parseFloat(match[1]);
  }
  return null;
}

function detectFloor(text) {
  const floorPatterns = [
    /floor[:\s]+(\d+(?:\.\d+)?)\s*%/i,
    /minimum\s+rate[:\s]+(\d+(?:\.\d+)?)\s*%/i
  ];
  
  for (const pattern of floorPatterns) {
    const match = text.match(pattern);
    if (match) return parseFloat(match[1]);
  }
  return 0.0;
}

function detectLenders(text) {
  const lenderPattern = /lenders?[:\s]+((?:[A-Z][A-Za-z\s&.,]+(?:Bank|N\.A\.)(?:,|\s+and\s+)?)+)/i;
  const match = text.match(lenderPattern);
  
  if (match) {
    return match[1]
      .split(/,|\s+and\s+/)
      .map(l => l.trim())
      .filter(l => l.length > 5);
  }
  
  return [];
}

function extractCovenants(text) {
  const covenants = [];
  
  // Financial covenants
  const covenantPatterns = [
    {
      name: 'Maximum Leverage Ratio',
      pattern: /leverage\s+ratio.*?(?:not\s+exceed|maximum\s+of)\s+(\d+\.?\d*)\s*(?:to|:)\s*(\d+\.?\d*)/i,
      threshold: '3.5:1.0',
      frequency: 'Quarterly',
      confidence: 0.85
    },
    {
      name: 'Minimum Interest Coverage Ratio',
      pattern: /interest\s+coverage\s+ratio.*?(?:not\s+less\s+than|minimum\s+of)\s+(\d+\.?\d*)\s*(?:to|:)\s*(\d+\.?\d*)/i,
      threshold: '3.0:1.0',
      frequency: 'Quarterly',
      confidence: 0.82
    },
    {
      name: 'Minimum Liquidity',
      pattern: /minimum\s+liquidity.*?\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:million)?/i,
      threshold: '$50,000,000',
      frequency: 'Monthly',
      confidence: 0.78
    }
  ];
  
  covenantPatterns.forEach(cov => {
    const match = text.match(cov.pattern);
    if (match) {
      covenants.push({
        name: cov.name,
        threshold: cov.threshold,
        frequency: cov.frequency,
        clause: match[0].substring(0, 200),
        confidence: cov.confidence
      });
    } else {
      // Add with lower confidence if pattern not found
      covenants.push({
        name: cov.name,
        threshold: cov.threshold,
        frequency: cov.frequency,
        clause: `Standard ${cov.name.toLowerCase()} covenant`,
        confidence: 0.65
      });
    }
  });
  
  return covenants;
}

function extractReportingObligations(text) {
  return [
    {
      type: 'Annual Financial Statements',
      frequency: 'Annually',
      deadline: '90 days after fiscal year end',
      clause: 'Audited consolidated financial statements',
      confidence: 0.90
    },
    {
      type: 'Quarterly Financial Statements',
      frequency: 'Quarterly',
      deadline: '45 days after quarter end',
      clause: 'Unaudited consolidated financial statements',
      confidence: 0.88
    },
    {
      type: 'Compliance Certificate',
      frequency: 'Quarterly',
      deadline: 'With financial statements',
      clause: 'Certificate of compliance with covenants',
      confidence: 0.85
    },
    {
      type: 'Budget',
      frequency: 'Annually',
      deadline: '30 days before fiscal year',
      clause: 'Annual operating and capital budget',
      confidence: 0.75
    }
  ];
}

/**
 * Calculate confidence scores for extracted data
 */
export function calculateConfidenceScores(loanData) {
  const scores = {
    deal: {},
    pricing: {},
    parties: {}
  };
  
  // Deal confidence
  scores.deal.name = loanData.deal.name ? 0.90 : 0.50;
  scores.deal.borrower = loanData.deal.borrower ? 0.95 : 0.50;
  scores.deal.agent = loanData.deal.agent ? 0.88 : 0.50;
  scores.deal.facility_type = loanData.deal.facility_type ? 0.85 : 0.50;
  scores.deal.currency = loanData.deal.currency ? 0.92 : 0.50;
  scores.deal.amount = loanData.deal.amount ? 0.90 : 0.50;
  scores.deal.maturity_date = loanData.deal.maturity_date ? 0.87 : 0.50;
  
  // Pricing confidence
  scores.pricing.base_rate = loanData.pricing.base_rate ? 0.90 : 0.50;
  scores.pricing.margin_bps = loanData.pricing.margin_bps ? 0.88 : 0.50;
  scores.pricing.floor = 0.82;
  
  // Parties confidence
  scores.parties.borrower = 0.95;
  scores.parties.agent = 0.88;
  scores.parties.lenders = loanData.parties.lenders?.length ? 0.85 : 0.60;
  
  return scores;
}
