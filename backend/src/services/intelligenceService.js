/**
 * AI-Driven Loan Document Intelligence & Negotiation Assistant
 * Provides commercial summaries, risk analysis, negotiation suggestions,
 * clause dependency graphs, and change impact analysis
 */

import * as hfService from './huggingfaceService.js';

const USE_HUGGINGFACE = hfService.isHuggingFaceEnabled();
const USE_OPENAI = !!process.env.OPENAI_API_KEY;
const USE_MOCK = !USE_HUGGINGFACE && !USE_OPENAI;

console.log('🧠 Intelligence Service:', {
  huggingface: USE_HUGGINGFACE ? '✓' : '✗',
  openai: USE_OPENAI ? '✓' : '✗',
  mock: USE_MOCK ? '✓ (fallback)' : '✗'
});

/**
 * Generate a business-friendly commercial summary
 */
export async function generateCommercialSummary(loanData, documentText = '') {
  if (USE_HUGGINGFACE) {
    try {
      console.log('🤗 Generating summary with Hugging Face...');
      const aiSummary = await hfService.generateCommercialSummary(loanData.deal);
      
      // Combine AI-generated summary with structured data
      return {
        overview: {
          headline: `${loanData.deal.currency} ${formatAmount(loanData.deal.amount)} ${loanData.deal.facility_type}`,
          borrower: loanData.deal.borrower,
          agent: loanData.deal.agent || loanData.parties?.agent,
          executiveSummary: aiSummary || mockCommercialSummary(loanData).overview.executiveSummary
        },
        keyTerms: mockCommercialSummary(loanData).keyTerms,
        obligations: mockCommercialSummary(loanData).obligations,
        keyDeadlines: extractKeyDeadlines(loanData),
        highRisks: mockCommercialSummary(loanData).highRisks,
        aiGenerated: true
      };
    } catch (error) {
      console.error('AI summary generation failed:', error);
      return mockCommercialSummary(loanData);
    }
  }
  
  if (USE_OPENAI) {
    // OpenAI implementation would go here
    return mockCommercialSummary(loanData);
  }
  
  return mockCommercialSummary(loanData);
}

function mockCommercialSummary(loanData) {
  const { deal, pricing, covenants, parties, reporting } = loanData;
  
  return {
    overview: {
      headline: `${deal.currency} ${formatAmount(deal.amount)} ${deal.facility_type}`,
      borrower: deal.borrower,
      agent: deal.agent || parties?.agent,
      executiveSummary: `This ${deal.facility_type} provides ${deal.currency} ${formatAmount(deal.amount)} in financing to ${deal.borrower}. The facility carries a ${pricing.base_rate} + ${pricing.margin_bps} bps pricing structure with a floor of ${pricing.floor}%. The agreement includes ${covenants?.length || 0} financial covenants and requires ${reporting?.length || 0} regular reporting obligations.`
    },
    keyTerms: {
      facilityAmount: `${deal.currency} ${formatAmount(deal.amount)}`,
      facilityType: deal.facility_type,
      maturityDate: deal.maturity_date,
      pricing: `${pricing.base_rate} + ${pricing.margin_bps} bps (Floor: ${pricing.floor}%)`,
      purpose: deal.purpose || 'General corporate purposes'
    },
    obligations: {
      financial: covenants?.map(c => ({
        name: c.name || c.type,
        description: c.description || `Maintain ${c.type}`,
        frequency: c.frequency || 'Quarterly',
        threshold: c.threshold || c.value
      })) || [],
      reporting: reporting?.map(r => ({
        name: r.type,
        frequency: r.frequency,
        deadline: r.deadline_days ? `${r.deadline_days} days after period end` : 'As specified'
      })) || []
    },
    keyDeadlines: extractKeyDeadlines(loanData),
    highRiskClauses: identifyHighRiskClauses(loanData)
  };
}

/**
 * Analyze risks and obligations across the loan agreement
 */
export async function analyzeRisks(loanData) {
  if (USE_HUGGINGFACE) {
    try {
      console.log('🤗 Analyzing risks with Hugging Face AI...');
      const aiRisks = await hfService.analyzeRisks('', loanData.deal);
      
      // Try to parse AI response, fall back to mock if parsing fails
      try {
        const parsedRisks = JSON.parse(aiRisks);
        if (Array.isArray(parsedRisks) && parsedRisks.length > 0) {
          return {
            risks: parsedRisks,
            riskScore: calculateRiskScore(parsedRisks),
            aiGenerated: true
          };
        }
      } catch (parseError) {
        console.log('⚠️  Could not parse AI risk response, using mock');
      }
    } catch (error) {
      console.error('AI risk analysis failed:', error);
    }
  }
  
  return mockRiskAnalysis(loanData);
}

function mockRiskAnalysis(loanData) {
  const { covenants, reporting, deal } = loanData;
  const risks = [];

  // Analyze covenant risks
  if (covenants) {
    covenants.forEach((covenant, idx) => {
      const severity = assessCovenantSeverity(covenant);
      if (severity !== 'Low') {
        risks.push({
          id: `covenant_risk_${idx}`,
          category: 'Financial Covenant',
          severity: severity,
          title: covenant.name || covenant.type,
          description: covenant.description || `${covenant.type} requirement may be restrictive`,
          impact: severity === 'High' 
            ? 'Breach could trigger Event of Default and immediate acceleration'
            : 'May limit operational flexibility and require frequent monitoring',
          sourceClause: `Section 6.${idx + 1} - Financial Covenants`,
          mitigation: `Consider negotiating ${covenant.type === 'Debt to EBITDA' ? 'higher ratio' : 'lower threshold'} or adding equity cure rights`
        });
      }
    });
  }

  // Analyze reporting burden
  if (reporting && reporting.length > 4) {
    risks.push({
      id: 'reporting_burden',
      category: 'Reporting Obligation',
      severity: 'Medium',
      title: 'Heavy Reporting Requirements',
      description: `${reporting.length} separate reporting obligations required`,
      impact: 'Significant administrative burden; late delivery constitutes Event of Default',
      sourceClause: 'Section 5 - Information Covenants',
      mitigation: 'Consolidate reporting requirements or extend delivery deadlines'
    });
  }

  // Check for short deadlines
  const shortDeadlines = reporting?.filter(r => r.deadline_days && r.deadline_days < 30) || [];
  if (shortDeadlines.length > 0) {
    risks.push({
      id: 'short_deadlines',
      category: 'Reporting Deadline',
      severity: 'High',
      title: 'Tight Reporting Deadlines',
      description: `${shortDeadlines.length} reports due within 30 days`,
      impact: 'High risk of technical default due to timing constraints',
      sourceClause: 'Section 5.1 - Financial Statements',
      mitigation: 'Negotiate 45-60 day delivery periods standard in market'
    });
  }

  // Change of Control
  risks.push({
    id: 'change_of_control',
    category: 'Control Provisions',
    severity: 'High',
    title: 'Change of Control Clause',
    description: 'Any change in ownership/control triggers mandatory prepayment',
    impact: 'Limits strategic flexibility for M&A, IPO, or ownership restructuring',
    sourceClause: 'Section 7.3 - Events of Default',
    mitigation: 'Carve out friendly acquisitions or negotiate consent threshold'
  });

  // Cross-Default Risk
  if (deal.amount > 50000000) {
    risks.push({
      id: 'cross_default',
      category: 'Cross-Default',
      severity: 'High',
      title: 'Broad Cross-Default Provisions',
      description: 'Default under any debt > $1M triggers default here',
      impact: 'Creates cascading default risk across capital structure',
      sourceClause: 'Section 7.1(d) - Cross-Default',
      mitigation: 'Increase materiality threshold to $5M+ or limit to senior debt only'
    });
  }

  // MAC Clause
  risks.push({
    id: 'mac_clause',
    category: 'Material Adverse Change',
    severity: 'Medium',
    title: 'Material Adverse Change Clause',
    description: 'Lender may accelerate upon "material adverse change" in business/financials',
    impact: 'Subjective standard gives lender broad discretion',
    sourceClause: 'Section 7.1(e) - Events of Default',
    mitigation: 'Define MAC with objective criteria and materiality thresholds'
  });

  return {
    riskCount: {
      high: risks.filter(r => r.severity === 'High').length,
      medium: risks.filter(r => r.severity === 'Medium').length,
      low: risks.filter(r => r.severity === 'Low').length
    },
    risks: risks,
    overallRiskScore: calculateOverallRisk(risks),
    recommendedActions: generateRiskMitigationActions(risks)
  };
}

/**
 * Suggest negotiation alternatives for a specific clause
 */
export async function suggestNegotiationText(clauseText, clauseType, clauseContext = {}) {
  if (USE_HUGGINGFACE) {
    try {
      console.log('🤗 Generating negotiation alternatives with Hugging Face...');
      const aiResponse = await hfService.generateNegotiationAlternatives(clauseText, clauseType);
      
      // Try to parse AI response
      try {
        const parsed = JSON.parse(aiResponse);
        if (parsed.marketTypical && parsed.borrowerFriendly && parsed.lenderProtection) {
          return {
            original: {
              text: clauseText,
              analysis: analyzeClausePosition(clauseText, clauseType)
            },
            alternatives: [
              {
                version: 'Market Typical',
                text: parsed.marketTypical.text,
                rationale: parsed.marketTypical.rationale,
                marketPosition: 'Standard',
                riskImpact: {
                  borrower: parsed.marketTypical.borrowerRisk || 'Medium',
                  lender: 'Medium'
                }
              },
              {
                version: 'Borrower-Friendly',
                text: parsed.borrowerFriendly.text,
                rationale: parsed.borrowerFriendly.rationale,
                marketPosition: 'Aggressive',
                riskImpact: {
                  borrower: parsed.borrowerFriendly.borrowerRisk || 'Low',
                  lender: 'High'
                }
              },
              {
                version: 'Lender-Protection',
                text: parsed.lenderProtection.text,
                rationale: parsed.lenderProtection.rationale,
                marketPosition: 'Conservative',
                riskImpact: {
                  borrower: parsed.lenderProtection.borrowerRisk || 'High',
                  lender: 'Low'
                }
              }
            ],
            aiGenerated: true
          };
        }
      } catch (parseError) {
        console.log('⚠️  Could not parse AI negotiation response, using mock');
      }
    } catch (error) {
      console.error('AI negotiation generation failed:', error);
    }
  }
  
  return mockNegotiationSuggestions(clauseText, clauseType, clauseContext);
}

function mockNegotiationSuggestions(clauseText, clauseType, context) {
  const suggestions = getNegotiationTemplates(clauseType, context);
  
  return {
    original: {
      text: clauseText,
      analysis: analyzeClausePosition(clauseText, clauseType)
    },
    alternatives: suggestions,
    comparison: {
      riskSpectrum: suggestions.map(s => ({
        version: s.version,
        borrowerRisk: s.riskImpact.borrower,
        lenderRisk: s.riskImpact.lender,
        marketStandard: s.marketPosition === 'Standard'
      })),
      keyDifferences: highlightKeyDifferences(clauseText, suggestions)
    }
  };
}

function getNegotiationTemplates(clauseType, context) {
  const templates = {
    'financial_covenant': [
      {
        version: 'Market Typical',
        text: `Borrower shall maintain a Debt to EBITDA ratio of not more than 3.5:1.0, tested quarterly. Equity cure rights permitted up to 2 times per year.`,
        rationale: 'Standard leverage covenant with typical equity cure provision allowing shareholder support',
        riskImpact: {
          borrower: 'Medium - Balanced restriction with cure flexibility',
          lender: 'Medium - Protected but allows reasonable cure mechanism'
        },
        marketPosition: 'Standard'
      },
      {
        version: 'Borrower-Friendly',
        text: `Borrower shall maintain a Debt to EBITDA ratio of not more than 4.0:1.0, tested quarterly, with a step-down to 3.5:1.0 after 18 months. Unlimited equity cure rights. Compliance tested on a trailing twelve-month basis with one-quarter cushion for temporary breaches.`,
        rationale: 'Provides higher initial leverage capacity, unlimited cures, and compliance cushion for operational volatility',
        riskImpact: {
          borrower: 'Low - Maximum operational flexibility',
          lender: 'High - Reduced protection, higher risk tolerance required'
        },
        marketPosition: 'Aggressive'
      },
      {
        version: 'Lender-Protection',
        text: `Borrower shall maintain a Debt to EBITDA ratio of not more than 3.0:1.0, tested quarterly. Fixed Charge Coverage Ratio of minimum 1.25:1.0. No equity cure rights. EBITDA adjustments limited to $5M annually.`,
        rationale: 'Tight covenant package with multiple metrics, no cure rights, and limited EBITDA add-backs',
        riskImpact: {
          borrower: 'High - Very restrictive, limited flexibility',
          lender: 'Low - Maximum protection, early warning system'
        },
        marketPosition: 'Conservative'
      }
    ],
    'reporting_obligation': [
      {
        version: 'Market Typical',
        text: `Annual financial statements within 90 days of fiscal year end (audited). Quarterly financial statements within 45 days of quarter end (unaudited). Compliance certificate with each delivery.`,
        rationale: 'Standard reporting timelines used in middle market credit facilities',
        riskImpact: {
          borrower: 'Medium - Manageable with proper planning',
          lender: 'Medium - Adequate visibility with reasonable timing'
        },
        marketPosition: 'Standard'
      },
      {
        version: 'Borrower-Friendly',
        text: `Annual financial statements within 120 days of fiscal year end (audited). Quarterly financial statements within 60 days of quarter end (unaudited) for Q1-Q3 only. Compliance certificate quarterly. Grace period of 10 days for delivery.`,
        rationale: 'Extended deadlines reduce administrative burden; eliminates Q4 separate quarterly report',
        riskImpact: {
          borrower: 'Low - Reduced compliance pressure',
          lender: 'Medium-High - Delayed visibility into financial performance'
        },
        marketPosition: 'Aggressive'
      },
      {
        version: 'Lender-Protection',
        text: `Annual financial statements within 60 days (audited). Monthly financial statements within 20 days of month end. Weekly cash flow reports. Compliance certificate with all deliveries. Immediate notification of any Material Adverse Change.`,
        rationale: 'Intensive monitoring provides maximum visibility and early warning capability',
        riskImpact: {
          borrower: 'High - Significant administrative burden',
          lender: 'Low - Real-time visibility and control'
        },
        marketPosition: 'Conservative'
      }
    ],
    'change_of_control': [
      {
        version: 'Market Typical',
        text: `"Change of Control" means (a) any person or group acquires 35% or more of voting equity, or (b) majority of Board of Directors changes within 12-month period, or (c) sale of substantially all assets. Upon Change of Control, Borrower must prepay all amounts or obtain lender consent (not to be unreasonably withheld).`,
        rationale: 'Balanced definition with reasonable threshold and consent option',
        riskImpact: {
          borrower: 'Medium - Allows moderate ownership changes',
          lender: 'Medium - Protected on major control shifts'
        },
        marketPosition: 'Standard'
      },
      {
        version: 'Borrower-Friendly',
        text: `"Change of Control" means any person or group (other than Permitted Holders) acquires 50% or more of voting equity AND majority of Board of Directors changes. IPO or strategic acquisition by investment-grade entity excluded. Upon Change of Control, lenders may request prepayment with 90-day notice period.`,
        rationale: 'High threshold with carve-outs for value-enhancing transactions and extended cure period',
        riskImpact: {
          borrower: 'Low - Maximum M&A and restructuring flexibility',
          lender: 'High - Limited protection on ownership changes'
        },
        marketPosition: 'Aggressive'
      },
      {
        version: 'Lender-Protection',
        text: `"Change of Control" means (a) any person acquires 25% or more of voting equity, or (b) any change in Board majority, or (c) current CEO/CFO both depart within 6 months, or (d) any merger, consolidation or asset sale. Automatic Event of Default upon Change of Control; immediate acceleration and prepayment mandatory.`,
        rationale: 'Broad definition captures nearly all control changes with automatic acceleration',
        riskImpact: {
          borrower: 'High - Severely limits strategic options',
          lender: 'Low - Maximum protection on any control shift'
        },
        marketPosition: 'Conservative'
      }
    ],
    'cross_default': [
      {
        version: 'Market Typical',
        text: `Event of Default if Borrower defaults under any other debt obligation exceeding $5,000,000 in principal amount, and such default continues beyond applicable grace period or results in acceleration.`,
        rationale: 'Material threshold prevents technical defaults from minor obligations',
        riskImpact: {
          borrower: 'Medium - Reasonable materiality threshold',
          lender: 'Medium - Protected on significant other debt'
        },
        marketPosition: 'Standard'
      },
      {
        version: 'Borrower-Friendly',
        text: `Event of Default only if Borrower defaults under senior secured debt exceeding $10,000,000 that results in actual acceleration (not just right to accelerate). Excludes purchase money debt, equipment financing, and intercompany obligations.`,
        rationale: 'High threshold, limited to senior debt only, requires actual (not potential) acceleration',
        riskImpact: {
          borrower: 'Low - Insulated from minor defaults elsewhere',
          lender: 'High - Limited early warning of credit deterioration'
        },
        marketPosition: 'Aggressive'
      },
      {
        version: 'Lender-Protection',
        text: `Event of Default if Borrower or any Subsidiary defaults under any debt, lease, or trade payable exceeding $1,000,000, or if any lender exercises any remedy, or if Borrower is in breach of any material contract. Includes contingent obligations and guarantees.`,
        rationale: 'Broad cross-default with low threshold captures nearly all credit stress indicators',
        riskImpact: {
          borrower: 'High - Creates cascading default risk',
          lender: 'Low - Maximum early warning protection'
        },
        marketPosition: 'Conservative'
      }
    ],
    'mac_clause': [
      {
        version: 'Market Typical',
        text: `"Material Adverse Effect" means a material adverse change in (a) the business, operations, assets, or financial condition of Borrower and its Subsidiaries taken as a whole, or (b) the ability of Borrower to perform its obligations under this Agreement. Excludes changes affecting the industry generally or the economy.`,
        rationale: 'Standard MAC definition with reasonable scope and industry carve-outs',
        riskImpact: {
          borrower: 'Medium - Some subjectivity but industry protection',
          lender: 'Medium - Reasonable protection trigger'
        },
        marketPosition: 'Standard'
      },
      {
        version: 'Borrower-Friendly',
        text: `"Material Adverse Effect" means a demonstrable and sustained material adverse change in the financial condition of Borrower (measured by decline in EBITDA of 30% or more for two consecutive quarters) that is specific to Borrower (not industry-wide). Excludes: general economic conditions, regulatory changes, force majeure events, pandemic, war, and any matter disclosed to Lenders prior to closing.`,
        rationale: 'Objective criteria with high threshold and broad exclusions',
        riskImpact: {
          borrower: 'Low - Clear definition, high bar for trigger',
          lender: 'High - Limited flexibility to respond to deterioration'
        },
        marketPosition: 'Aggressive'
      },
      {
        version: 'Lender-Protection',
        text: `"Material Adverse Effect" means any change, event, or condition that Lender reasonably determines has materially impaired, or could reasonably be expected to materially impair, (a) business, operations, properties, assets, or condition (financial or otherwise), (b) ability to perform obligations, or (c) validity or enforceability of this Agreement. Determination by Lender in its reasonable discretion.`,
        rationale: 'Broad definition with subjective standard and lender discretion',
        riskImpact: {
          borrower: 'High - Highly subjective, lender discretion',
          lender: 'Low - Maximum flexibility to respond'
        },
        marketPosition: 'Conservative'
      }
    ]
  };

  return templates[clauseType] || generateGenericAlternatives(clauseType);
}

/**
 * Build clause dependency graph
 */
export function buildClauseGraph(loanData) {
  const nodes = [];
  const edges = [];
  let nodeId = 0;

  // Build nodes for each clause type
  if (loanData.covenants) {
    loanData.covenants.forEach((covenant, idx) => {
      const id = `covenant_${nodeId++}`;
      nodes.push({
        id,
        type: 'COVENANT',
        category: 'Financial Covenant',
        label: covenant.name || covenant.type,
        data: covenant,
        section: `6.${idx + 1}`
      });
    });
  }

  if (loanData.reporting) {
    loanData.reporting.forEach((report, idx) => {
      const id = `reporting_${nodeId++}`;
      nodes.push({
        id,
        type: 'REPORTING',
        category: 'Information Covenant',
        label: report.type,
        data: report,
        section: `5.${idx + 1}`
      });
    });
  }

  // Add Events of Default node
  const eodNode = `event_default_${nodeId++}`;
  nodes.push({
    id: eodNode,
    type: 'EVENT_OF_DEFAULT',
    category: 'Events of Default',
    label: 'Events of Default',
    section: '7.1'
  });

  // Add Change of Control node
  const cocNode = `change_control_${nodeId++}`;
  nodes.push({
    id: cocNode,
    type: 'CHANGE_OF_CONTROL',
    category: 'Control Provisions',
    label: 'Change of Control',
    section: '7.3'
  });

  // Add Cross-Default node
  const cdNode = `cross_default_${nodeId++}`;
  nodes.push({
    id: cdNode,
    type: 'CROSS_DEFAULT',
    category: 'Cross-Default',
    label: 'Cross-Default',
    section: '7.1(d)'
  });

  // Build edges - relationships
  const covenantNodes = nodes.filter(n => n.type === 'COVENANT');
  const reportingNodes = nodes.filter(n => n.type === 'REPORTING');

  // Covenant breaches trigger Events of Default
  covenantNodes.forEach(node => {
    edges.push({
      from: node.id,
      to: eodNode,
      relationship: 'TRIGGERS',
      reason: 'Covenant breach constitutes Event of Default',
      impact: 'High - Can lead to acceleration and mandatory prepayment'
    });
  });

  // Reporting failures trigger Events of Default
  reportingNodes.forEach(node => {
    edges.push({
      from: node.id,
      to: eodNode,
      relationship: 'TRIGGERS',
      reason: 'Failure to deliver required reports constitutes Event of Default',
      impact: 'Medium - Technical default risk'
    });
  });

  // Covenants require reporting to monitor
  covenantNodes.forEach(covNode => {
    reportingNodes.forEach(repNode => {
      if (repNode.data.type.includes('Financial') || repNode.data.type.includes('Compliance')) {
        edges.push({
          from: covNode.id,
          to: repNode.id,
          relationship: 'REQUIRES',
          reason: 'Covenant compliance requires financial reporting',
          impact: 'Reporting drives covenant testing'
        });
      }
    });
  });

  // Change of Control triggers mandatory prepayment
  edges.push({
    from: cocNode,
    to: eodNode,
    relationship: 'TRIGGERS',
    reason: 'Change of Control requires consent or prepayment',
    impact: 'High - Can force refinancing or transaction structure changes'
  });

  // Cross-Default links to Events of Default
  edges.push({
    from: cdNode,
    to: eodNode,
    relationship: 'TRIGGERS',
    reason: 'Default on other debt triggers default here',
    impact: 'High - Creates cascading default risk'
  });

  return {
    nodes,
    edges,
    summary: {
      totalClauses: nodes.length,
      relationships: edges.length,
      criticalPaths: identifyCriticalPaths(nodes, edges)
    }
  };
}

/**
 * Analyze impact of changing a specific clause
 */
export function analyzeChangeImpact(clauseId, currentText, newText, clauseGraph) {
  const node = clauseGraph.nodes.find(n => n.id === clauseId);
  if (!node) {
    return { error: 'Clause not found' };
  }

  // Find all edges connected to this clause
  const downstream = clauseGraph.edges.filter(e => e.from === clauseId);
  const upstream = clauseGraph.edges.filter(e => e.to === clauseId);

  // Analyze text changes
  const changes = analyzeTextChanges(currentText, newText);

  // Determine impact on related clauses
  const impactedClauses = downstream.map(edge => {
    const targetNode = clauseGraph.nodes.find(n => n.id === edge.to);
    return {
      clauseId: edge.to,
      clauseName: targetNode.label,
      relationship: edge.relationship,
      impactLevel: assessImpactLevel(node, targetNode, changes),
      description: edge.reason,
      recommendation: generateImpactRecommendation(node, targetNode, changes)
    };
  });

  const dependentOn = upstream.map(edge => {
    const sourceNode = clauseGraph.nodes.find(n => n.id === edge.from);
    return {
      clauseId: edge.from,
      clauseName: sourceNode.label,
      relationship: edge.relationship,
      note: `${node.label} depends on ${sourceNode.label}`
    };
  });

  return {
    clause: {
      id: clauseId,
      name: node.label,
      category: node.category,
      section: node.section
    },
    changes: {
      summary: changes.summary,
      keyChanges: changes.keyChanges,
      riskDelta: changes.riskDelta
    },
    impact: {
      directlyAffects: impactedClauses.length,
      impactedClauses,
      dependentOn,
      overallImpact: calculateOverallImpact(impactedClauses),
      businessSummary: generateBusinessImpactSummary(node, changes, impactedClauses)
    },
    recommendations: generateChangeRecommendations(node, changes, impactedClauses)
  };
}

// Helper functions

function formatAmount(amount) {
  if (!amount) return 'TBD';
  return Number(amount).toLocaleString();
}

function extractKeyDeadlines(loanData) {
  const deadlines = [];
  
  if (loanData.deal?.maturity_date) {
    deadlines.push({
      date: loanData.deal.maturity_date,
      type: 'Maturity',
      description: 'Facility maturity date - full repayment required',
      priority: 'Critical'
    });
  }

  if (loanData.reporting) {
    loanData.reporting.forEach(r => {
      if (r.deadline_days) {
        deadlines.push({
          type: r.type,
          recurring: r.frequency,
          deadline: `${r.deadline_days} days after period end`,
          priority: r.deadline_days < 30 ? 'High' : 'Medium'
        });
      }
    });
  }

  return deadlines;
}

function identifyHighRiskClauses(loanData) {
  const highRisk = [];

  if (loanData.covenants) {
    loanData.covenants.forEach(covenant => {
      if (assessCovenantSeverity(covenant) === 'High') {
        highRisk.push({
          clause: covenant.name || covenant.type,
          risk: 'Restrictive financial covenant',
          section: 'Financial Covenants'
        });
      }
    });
  }

  return highRisk;
}

function assessCovenantSeverity(covenant) {
  if (!covenant.type) return 'Low';
  
  const type = covenant.type.toLowerCase();
  
  if (type.includes('debt') || type.includes('leverage')) {
    const threshold = covenant.threshold || covenant.value;
    if (threshold && threshold < 3.0) return 'High';
    if (threshold && threshold < 4.0) return 'Medium';
  }
  
  if (type.includes('coverage') || type.includes('liquidity')) {
    return 'High';
  }
  
  return 'Medium';
}

function calculateOverallRisk(risks) {
  const highCount = risks.filter(r => r.severity === 'High').length;
  const medCount = risks.filter(r => r.severity === 'Medium').length;
  
  const score = (highCount * 3) + (medCount * 1.5);
  
  if (score >= 9) return { level: 'High', score: Math.min(100, score * 5) };
  if (score >= 5) return { level: 'Medium', score: score * 8 };
  return { level: 'Low', score: score * 10 };
}

function generateRiskMitigationActions(risks) {
  const actions = [];
  
  if (risks.some(r => r.category === 'Financial Covenant' && r.severity === 'High')) {
    actions.push('Negotiate covenant headroom or equity cure rights');
  }
  
  if (risks.some(r => r.category === 'Reporting Deadline' && r.severity === 'High')) {
    actions.push('Extend reporting deadlines to 45-60 days');
  }
  
  if (risks.some(r => r.id === 'change_of_control')) {
    actions.push('Carve out strategic transactions from Change of Control');
  }
  
  if (risks.some(r => r.id === 'cross_default')) {
    actions.push('Increase cross-default threshold to $5M+');
  }
  
  return actions;
}

function analyzeClausePosition(clauseText, clauseType) {
  return {
    marketPosition: 'Standard',
    strengths: ['Commonly accepted language', 'Precedent available'],
    concerns: ['May be improved with negotiation'],
    negotiability: 'Medium'
  };
}

function highlightKeyDifferences(original, alternatives) {
  return alternatives.map(alt => ({
    version: alt.version,
    keyDifferences: [
      `Risk level: ${alt.riskImpact.borrower}`,
      `Market position: ${alt.marketPosition}`,
      alt.version === 'Borrower-Friendly' ? 'More operational flexibility' : 
      alt.version === 'Lender-Protection' ? 'Tighter controls' : 'Balanced approach'
    ]
  }));
}

function generateGenericAlternatives(clauseType) {
  return [
    {
      version: 'Market Typical',
      text: 'Standard market terms for this clause type.',
      rationale: 'Commonly accepted in market',
      riskImpact: { borrower: 'Medium', lender: 'Medium' },
      marketPosition: 'Standard'
    },
    {
      version: 'Borrower-Friendly',
      text: 'Modified terms providing additional flexibility to borrower.',
      rationale: 'Increased operational flexibility',
      riskImpact: { borrower: 'Low', lender: 'High' },
      marketPosition: 'Aggressive'
    },
    {
      version: 'Lender-Protection',
      text: 'Enhanced protective terms for lender.',
      rationale: 'Additional lender protections',
      riskImpact: { borrower: 'High', lender: 'Low' },
      marketPosition: 'Conservative'
    }
  ];
}

function identifyCriticalPaths(nodes, edges) {
  const eodNodes = nodes.filter(n => n.type === 'EVENT_OF_DEFAULT');
  const paths = [];
  
  eodNodes.forEach(eod => {
    const triggers = edges.filter(e => e.to === eod.id);
    triggers.forEach(trigger => {
      const sourceNode = nodes.find(n => n.id === trigger.from);
      paths.push({
        path: `${sourceNode.label} → ${eod.label}`,
        risk: 'High',
        description: trigger.reason
      });
    });
  });
  
  return paths;
}

function analyzeTextChanges(oldText, newText) {
  const changes = {
    summary: 'Clause text modified',
    keyChanges: [],
    riskDelta: 'Neutral'
  };

  if (!oldText || !newText) return changes;

  // Simple analysis - in production would use NLP
  if (newText.length > oldText.length * 1.5) {
    changes.keyChanges.push('Significantly expanded language');
    changes.riskDelta = 'Increased complexity';
  } else if (newText.length < oldText.length * 0.7) {
    changes.keyChanges.push('Simplified or reduced language');
    changes.riskDelta = 'Potentially reduced protection';
  }

  if (newText.includes('shall') && !oldText.includes('shall')) {
    changes.keyChanges.push('Added mandatory obligation');
    changes.riskDelta = 'Increased obligation';
  }

  return changes;
}

function assessImpactLevel(sourceNode, targetNode, changes) {
  if (targetNode.type === 'EVENT_OF_DEFAULT') return 'High';
  if (sourceNode.type === 'COVENANT' && targetNode.type === 'REPORTING') return 'Medium';
  return 'Low';
}

function generateImpactRecommendation(sourceNode, targetNode, changes) {
  if (targetNode.type === 'EVENT_OF_DEFAULT') {
    return 'Review Event of Default triggers to ensure consistency';
  }
  return 'Review related clause for consistency';
}

function calculateOverallImpact(impactedClauses) {
  const highImpact = impactedClauses.filter(c => c.impactLevel === 'High').length;
  if (highImpact >= 2) return 'Critical';
  if (highImpact === 1) return 'High';
  if (impactedClauses.length > 0) return 'Medium';
  return 'Low';
}

function generateBusinessImpactSummary(node, changes, impactedClauses) {
  const highImpact = impactedClauses.filter(c => c.impactLevel === 'High');
  
  if (highImpact.length > 0) {
    return `Modifying ${node.label} will affect ${impactedClauses.length} related provisions, including ${highImpact.length} critical clauses. This change may trigger Events of Default or require corresponding updates to maintain consistency.`;
  }
  
  return `Modifying ${node.label} will affect ${impactedClauses.length} related provisions. Review these clauses to ensure consistency across the agreement.`;
}

function generateChangeRecommendations(node, changes, impactedClauses) {
  const recommendations = [];
  
  recommendations.push('Review all impacted clauses for consistency');
  
  if (impactedClauses.some(c => c.impactLevel === 'High')) {
    recommendations.push('Obtain legal review before finalizing change');
    recommendations.push('Consider documenting rationale for amendment');
  }
  
  if (node.type === 'COVENANT') {
    recommendations.push('Update compliance tracking systems');
    recommendations.push('Notify finance team of revised testing requirements');
  }
  
  return recommendations;
}
