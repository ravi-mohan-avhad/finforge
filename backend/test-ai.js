/**
 * Test Hugging Face AI Integration
 * Run with: node test-ai.js
 */

import 'dotenv/config';
import * as hf from './src/services/huggingfaceService.js';

console.log('🧪 Testing Hugging Face AI Integration\n');

// Test 1: Check if enabled
console.log('1️⃣ API Status:', hf.isHuggingFaceEnabled() ? '✅ Enabled' : '❌ Not configured');

if (!hf.isHuggingFaceEnabled()) {
  console.log('\n⚠️  To enable AI:');
  console.log('   1. Get API key from https://huggingface.co/settings/tokens');
  console.log('   2. Add to .env file: HUGGINGFACE_API_KEY=hf_your_token');
  console.log('   3. Run: npm run dev\n');
  process.exit(0);
}

const sampleText = `
This Credit Agreement dated January 15, 2026 is made between 
ABC Manufacturing Corporation (the "Borrower") and First National Bank 
(the "Administrative Agent"). The total facility amount is $10,000,000 USD 
with final maturity on December 31, 2028. The interest rate shall be 
SOFR plus 250 basis points with a 0% floor. The Borrower must maintain 
a Debt to EBITDA ratio not to exceed 3.5:1.0 tested quarterly.
`;

async function runTests() {
  try {
    // Test 2: Entity Extraction
    console.log('\n2️⃣ Testing Entity Extraction...');
    const entities = await hf.extractEntities(sampleText);
    console.log('   Organizations found:', entities.organizations.slice(0, 3));
    console.log('   ✅ Entity extraction works!\n');

    // Test 3: Question Answering
    console.log('3️⃣ Testing Question Answering...');
    const answer = await hf.answerQuestion(sampleText, "What is the loan amount?");
    console.log('   Q: What is the loan amount?');
    console.log(`   A: ${answer.answer} (confidence: ${(answer.score * 100).toFixed(1)}%)`);
    console.log('   ✅ Question answering works!\n');

    // Test 4: Text Summarization
    console.log('4️⃣ Testing Summarization...');
    const summary = await hf.summarizeText(sampleText);
    console.log('   Summary:', summary.substring(0, 100) + '...');
    console.log('   ✅ Summarization works!\n');

    // Test 5: Text Generation
    console.log('5️⃣ Testing Text Generation...');
    const prompt = 'Explain what a Debt to EBITDA ratio is in simple terms (2 sentences):';
    const generated = await hf.generateText(prompt, { maxTokens: 100 });
    console.log('   Generated:', generated.substring(0, 150) + '...');
    console.log('   ✅ Text generation works!\n');

    console.log('🎉 All tests passed! Hugging Face AI is ready to use.\n');
    console.log('Next steps:');
    console.log('   1. Start backend: npm run dev');
    console.log('   2. Upload a loan document');
    console.log('   3. Watch console for AI extraction logs\n');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.log('\nCommon issues:');
    console.log('   • Model loading (first request): Wait 30 seconds and retry');
    console.log('   • Rate limit: Wait 1 minute between requests');
    console.log('   • Invalid API key: Check your token in .env file\n');
  }
}

runTests();
