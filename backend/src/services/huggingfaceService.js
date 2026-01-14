/**
 * Hugging Face AI Integration Service
 * Provides document understanding, text generation, and NLP capabilities
 * using Hugging Face Inference API
 */

const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;
const HF_API_BASE = 'https://api-inference.huggingface.co/models';

// Model configurations
const MODELS = {
  // Text generation for summaries and explanations
  GENERATION: 'meta-llama/Llama-3.2-3B-Instruct',
  // Alternative: 'mistralai/Mistral-7B-Instruct-v0.2'
  
  // Named Entity Recognition for extraction
  NER: 'dslim/bert-base-NER',
  
  // Question answering for specific data extraction
  QA: 'deepset/roberta-base-squad2',
  
  // Zero-shot classification for document categorization
  CLASSIFICATION: 'facebook/bart-large-mnli',
  
  // Summarization
  SUMMARIZATION: 'facebook/bart-large-cnn'
};

/**
 * Check if Hugging Face API is configured
 */
export function isHuggingFaceEnabled() {
  return !!HUGGINGFACE_API_KEY && HUGGINGFACE_API_KEY !== 'your_huggingface_api_key_here';
}

/**
 * Call Hugging Face Inference API
 */
async function callHuggingFace(model, payload, options = {}) {
  if (!isHuggingFaceEnabled()) {
    throw new Error('Hugging Face API key not configured');
  }

  const response = await fetch(`${HF_API_BASE}/${model}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HUGGINGFACE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Hugging Face API error:', error);
    throw new Error(`Hugging Face API error: ${response.status}`);
  }

  return await response.json();
}

/**
 * Generate text using LLM
 */
export async function generateText(prompt, options = {}) {
  try {
    const result = await callHuggingFace(MODELS.GENERATION, {
      inputs: prompt,
      parameters: {
        max_new_tokens: options.maxTokens || 512,
        temperature: options.temperature || 0.7,
        top_p: options.topP || 0.9,
        do_sample: true,
        return_full_text: false,
      },
    });

    return result[0]?.generated_text || result.generated_text || '';
  } catch (error) {
    console.error('Text generation error:', error);
    throw error;
  }
}

/**
 * Extract entities from text (companies, dates, amounts, etc.)
 */
export async function extractEntities(text) {
  try {
    // Limit text length for API
    const truncatedText = text.substring(0, 5000);
    
    const result = await callHuggingFace(MODELS.NER, {
      inputs: truncatedText,
    });

    // Group entities by type
    const entities = {
      organizations: [],
      persons: [],
      locations: [],
      dates: [],
      misc: []
    };

    result.forEach(entity => {
      const word = entity.word.replace('##', '');
      const type = entity.entity_group || entity.entity;
      
      if (type.includes('ORG')) entities.organizations.push(word);
      else if (type.includes('PER')) entities.persons.push(word);
      else if (type.includes('LOC')) entities.locations.push(word);
      else if (type.includes('DATE') || type.includes('TIME')) entities.dates.push(word);
      else entities.misc.push(word);
    });

    return entities;
  } catch (error) {
    console.error('Entity extraction error:', error);
    throw error;
  }
}

/**
 * Answer questions about document content
 */
export async function answerQuestion(context, question) {
  try {
    // Limit context length
    const truncatedContext = context.substring(0, 4000);
    
    const result = await callHuggingFace(MODELS.QA, {
      inputs: {
        question: question,
        context: truncatedContext,
      },
    });

    return {
      answer: result.answer,
      score: result.score,
      start: result.start,
      end: result.end,
    };
  } catch (error) {
    console.error('Question answering error:', error);
    throw error;
  }
}

/**
 * Summarize text
 */
export async function summarizeText(text, options = {}) {
  try {
    const result = await callHuggingFace(MODELS.SUMMARIZATION, {
      inputs: text.substring(0, 10000), // Model limits
      parameters: {
        max_length: options.maxLength || 250,
        min_length: options.minLength || 50,
        do_sample: false,
      },
    });

    return result[0]?.summary_text || result.summary_text || '';
  } catch (error) {
    console.error('Summarization error:', error);
    throw error;
  }
}

/**
 * Classify text into categories
 */
export async function classifyText(text, candidateLabels) {
  try {
    const result = await callHuggingFace(MODELS.CLASSIFICATION, {
      inputs: text.substring(0, 1000),
      parameters: {
        candidate_labels: candidateLabels,
      },
    });

    return {
      labels: result.labels,
      scores: result.scores,
      topLabel: result.labels[0],
      topScore: result.scores[0],
    };
  } catch (error) {
    console.error('Classification error:', error);
    throw error;
  }
}

/**
 * Extract loan deal terms using Q&A approach
 */
export async function extractDealTerms(documentText) {
  const questions = {
    borrower: "Who is the borrower?",
    agent: "Who is the administrative agent?",
    amount: "What is the loan amount or facility size?",
    currency: "What is the currency of the loan?",
    maturity: "What is the maturity date?",
    baseRate: "What is the base interest rate (SOFR, LIBOR, or Prime)?",
    margin: "What is the applicable margin in basis points?",
    purpose: "What is the purpose of the loan?",
    facilityType: "What type of facility is this (revolving, term loan, etc.)?"
  };

  const results = {};
  
  for (const [key, question] of Object.entries(questions)) {
    try {
      const answer = await answerQuestion(documentText, question);
      if (answer.score > 0.3) { // Only use answers with decent confidence
        results[key] = {
          value: answer.answer,
          confidence: Math.round(answer.score * 100),
        };
      }
    } catch (error) {
      console.error(`Error answering "${question}":`, error);
    }
  }

  return results;
}

/**
 * Extract financial covenants using Q&A
 */
export async function extractCovenants(documentText) {
  const questions = [
    "What financial covenants must the borrower maintain?",
    "What is the maximum debt to EBITDA ratio?",
    "What is the minimum EBITDA requirement?",
    "What is the minimum fixed charge coverage ratio?",
    "What is the minimum liquidity requirement?"
  ];

  const covenants = [];
  
  for (const question of questions) {
    try {
      const answer = await answerQuestion(documentText, question);
      if (answer.score > 0.3) {
        covenants.push({
          description: answer.answer,
          confidence: Math.round(answer.score * 100),
          source: question,
        });
      }
    } catch (error) {
      console.error(`Error extracting covenant:`, error);
    }
  }

  return covenants;
}

/**
 * Generate commercial summary using LLM
 */
export async function generateCommercialSummary(loanData) {
  const prompt = `You are a financial analyst. Write a concise executive summary of this loan agreement:

Borrower: ${loanData.borrower}
Amount: ${loanData.amount}
Type: ${loanData.facilityType}
Maturity: ${loanData.maturity}
Pricing: ${loanData.pricing}

Write a 3-paragraph summary covering:
1. Deal overview
2. Key economic terms
3. Major obligations and risks

Keep it professional and business-friendly.`;

  try {
    return await generateText(prompt, { maxTokens: 400 });
  } catch (error) {
    console.error('Summary generation error:', error);
    throw error;
  }
}

/**
 * Generate negotiation alternatives for a clause
 */
export async function generateNegotiationAlternatives(originalClause, clauseType) {
  const prompt = `You are a banking lawyer. Generate 3 alternative versions of this loan covenant:

Original: "${originalClause}"
Type: ${clauseType}

Provide exactly 3 alternatives:
1. MARKET TYPICAL: Standard industry language
2. BORROWER-FRIENDLY: More flexible terms
3. LENDER-PROTECTION: More restrictive terms

For each alternative, provide:
- The clause text
- Brief rationale (2 sentences)
- Risk level (Low/Medium/High for borrower)

Format as JSON with keys: marketTypical, borrowerFriendly, lenderProtection`;

  try {
    const response = await generateText(prompt, { maxTokens: 800, temperature: 0.8 });
    return response;
  } catch (error) {
    console.error('Negotiation generation error:', error);
    throw error;
  }
}

/**
 * Explain a clause in plain English
 */
export async function explainClause(clauseText, clauseType) {
  const prompt = `You are a financial educator. Explain this loan covenant in simple terms:

Clause: "${clauseText}"
Type: ${clauseType}

Provide:
1. What it means (plain English, 2-3 sentences)
2. Why it matters (1-2 sentences)
3. Common issues (1-2 sentences)

Be clear and concise.`;

  try {
    return await generateText(prompt, { maxTokens: 300 });
  } catch (error) {
    console.error('Clause explanation error:', error);
    throw error;
  }
}

/**
 * Analyze risks in a loan document
 */
export async function analyzeRisks(documentText, extractedData) {
  const prompt = `You are a credit risk analyst. Analyze risks in this loan agreement:

Deal: ${extractedData.facilityType} for ${extractedData.amount}
Borrower: ${extractedData.borrower}

Key terms: ${JSON.stringify(extractedData).substring(0, 500)}

Identify top 5 risks, each with:
- Risk name
- Severity (High/Medium/Low)
- Description (1 sentence)
- Mitigation suggestion (1 sentence)

Format as JSON array.`;

  try {
    const response = await generateText(prompt, { maxTokens: 600 });
    return response;
  } catch (error) {
    console.error('Risk analysis error:', error);
    throw error;
  }
}

/**
 * Batch processing with error handling and retries
 */
export async function batchProcess(tasks, maxConcurrent = 3) {
  const results = [];
  const errors = [];
  
  for (let i = 0; i < tasks.length; i += maxConcurrent) {
    const batch = tasks.slice(i, i + maxConcurrent);
    const batchResults = await Promise.allSettled(
      batch.map(task => task())
    );
    
    batchResults.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      } else {
        errors.push({
          index: i + index,
          error: result.reason,
        });
      }
    });
  }
  
  return { results, errors };
}

export default {
  isHuggingFaceEnabled,
  generateText,
  extractEntities,
  answerQuestion,
  summarizeText,
  classifyText,
  extractDealTerms,
  extractCovenants,
  generateCommercialSummary,
  generateNegotiationAlternatives,
  explainClause,
  analyzeRisks,
  batchProcess,
};
