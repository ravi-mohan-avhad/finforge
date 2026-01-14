import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../utils/api';
import { TrendingUp, AlertTriangle, Clock, Target, Lightbulb, Shield, FileText } from 'lucide-react';

function Intelligence() {
  const { id } = useParams();
  const [intelligence, setIntelligence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('summary');

  useEffect(() => {
    loadIntelligence();
  }, [id]);

  const loadIntelligence = async () => {
    try {
      const result = await api.getIntelligence(id);
      if (result.success) {
        setIntelligence(result.intelligence);
      }
    } catch (error) {
      console.error('Error loading intelligence:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '20px', color: '#cbd5e1' }}>Analyzing document intelligence...</p>
      </div>
    );
  }

  if (!intelligence) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p style={{ color: '#f1f5f9' }}>No intelligence data available</p>
      </div>
    );
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'High': return '#dc3545';
      case 'Medium': return '#ffa500';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'High': return '🔴';
      case 'Medium': return '🟡';
      case 'Low': return '🟢';
      default: return '⚪';
    }
  };

  return (
    <div style={{ padding: '30px', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div className="glass-card" style={{
        background: 'linear-gradient(135deg, rgba(96, 165, 250, 0.2) 0%, rgba(147, 51, 234, 0.2) 100%)',
        padding: '30px',
        borderRadius: '12px',
        marginBottom: '30px',
        border: '1px solid rgba(96, 165, 250, 0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
          <Lightbulb size={32} color="#fbbf24" />
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700', color: '#f1f5f9' }}>
              AI-Powered Deal Intelligence
            </h1>
            <p style={{ margin: '5px 0 0 0', fontSize: '16px', color: '#cbd5e1' }}>
              Negotiation-Ready • Change Impact Aware • Risk Intelligence
            </p>
          </div>
        </div>
        <div style={{ 
          display: 'flex', 
          gap: '20px', 
          marginTop: '20px',
          flexWrap: 'wrap'
        }}>
          <div style={{ background: 'rgba(96, 165, 250, 0.25)', padding: '12px 20px', borderRadius: '8px', border: '1px solid rgba(96, 165, 250, 0.4)' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9' }}>
              {intelligence.risks.riskCount.high + intelligence.risks.riskCount.medium}
            </div>
            <div style={{ fontSize: '12px', color: '#cbd5e1' }}>Identified Risks</div>
          </div>
          <div style={{ background: 'rgba(96, 165, 250, 0.25)', padding: '12px 20px', borderRadius: '8px', border: '1px solid rgba(96, 165, 250, 0.4)' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9' }}>
              {intelligence.clauseGraph.summary.totalClauses}
            </div>
            <div style={{ fontSize: '12px', color: '#cbd5e1' }}>Analyzed Clauses</div>
          </div>
          <div style={{ background: 'rgba(96, 165, 250, 0.25)', padding: '12px 20px', borderRadius: '8px', border: '1px solid rgba(96, 165, 250, 0.4)' }}>
            <div style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9' }}>
              {intelligence.clauseGraph.summary.relationships}
            </div>
            <div style={{ fontSize: '12px', color: '#cbd5e1' }}>Clause Dependencies</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ borderBottom: '2px solid rgba(148, 163, 184, 0.2)', marginBottom: '30px' }}>
        <div style={{ display: 'flex', gap: '5px' }}>
          {[
            { id: 'summary', label: 'Executive Summary', icon: FileText },
            { id: 'risks', label: 'Risk Intelligence', icon: AlertTriangle },
            { id: 'deadlines', label: 'Key Deadlines', icon: Clock },
            { id: 'hotspots', label: 'Negotiation Hotspots', icon: Target }
          ].map(section => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  background: activeSection === section.id ? 'rgba(96, 165, 250, 0.15)' : 'transparent',
                  borderBottom: activeSection === section.id ? '3px solid #60a5fa' : '3px solid transparent',
                  fontWeight: activeSection === section.id ? '600' : '400',
                  color: activeSection === section.id ? '#60a5fa' : '#94a3b8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                <Icon size={18} />
                {section.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Sections */}
      {activeSection === 'summary' && (
        <div>
          {/* Executive Summary */}
          <div className="glass-card" style={{ marginBottom: '20px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#f1f5f9' }}>
              <FileText size={24} color="#60a5fa" />
              Executive Summary
            </h2>
            <div style={{ 
              background: 'rgba(96, 165, 250, 0.15)', 
              padding: '20px', 
              borderRadius: '8px',
              border: '1px solid rgba(96, 165, 250, 0.3)',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '10px', color: '#60a5fa' }}>
                {intelligence.summary.overview.headline}
              </h3>
              <p style={{ fontSize: '16px', lineHeight: '1.6', color: '#cbd5e1' }}>
                {intelligence.summary.overview.executiveSummary}
              </p>
            </div>

            {/* Key Terms Grid */}
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#f1f5f9' }}>Key Economic Terms</h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '15px',
              marginBottom: '25px'
            }}>
              {Object.entries(intelligence.summary.keyTerms).map(([key, value]) => (
                <div key={key} className="glass-card-sm">
                  <div style={{ 
                    fontSize: '12px', 
                    fontWeight: '600', 
                    color: '#94a3b8', 
                    textTransform: 'uppercase',
                    marginBottom: '5px'
                  }}>
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#f1f5f9' }}>
                    {value}
                  </div>
                </div>
              ))}
            </div>

            {/* Major Obligations */}
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#f1f5f9' }}>Major Obligations</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#60a5fa' }}>
                  Financial Covenants
                </h4>
                {intelligence.summary.obligations.financial.map((obligation, idx) => (
                  <div key={idx} style={{
                    padding: '12px',
                    background: 'rgba(30, 41, 59, 0.5)',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.2)'
                  }}>
                    <div style={{ fontWeight: '600', marginBottom: '4px', color: '#f1f5f9' }}>{obligation.name}</div>
                    <div style={{ fontSize: '14px', color: '#94a3b8' }}>
                      {obligation.frequency} • Threshold: {obligation.threshold}
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#60a5fa' }}>
                  Reporting Requirements
                </h4>
                {intelligence.summary.obligations.reporting.map((report, idx) => (
                  <div key={idx} style={{
                    padding: '12px',
                    background: 'rgba(30, 41, 59, 0.5)',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.2)'
                  }}>
                    <div style={{ fontWeight: '600', marginBottom: '4px', color: '#f1f5f9' }}>{report.name}</div>
                    <div style={{ fontSize: '14px', color: '#94a3b8' }}>
                      {report.frequency} • {report.deadline}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'risks' && (
        <div>
          {/* Risk Overview */}
          <div className="glass-card" style={{ marginBottom: '20px', background: 'linear-gradient(135deg, rgba(248, 113, 113, 0.1) 0%, rgba(254, 226, 226, 0.1) 100%)', border: '1px solid rgba(248, 113, 113, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '10px', color: '#f1f5f9' }}>
                  Overall Risk Assessment
                </h2>
                <p style={{ fontSize: '16px', color: '#94a3b8' }}>
                  {intelligence.risks.risks.length} risks identified across covenant, reporting, and control provisions
                </p>
              </div>
              <div style={{
                background: getSeverityColor(intelligence.risks.overallRiskScore.level),
                color: 'white',
                padding: '20px 30px',
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', fontWeight: '700' }}>
                  {intelligence.risks.overallRiskScore.score}
                </div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Risk Score</div>
              </div>
            </div>
          </div>

          {/* Risk Distribution */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' }}>
            {['High', 'Medium', 'Low'].map(severity => (
              <div key={severity} className="glass-card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '36px', fontWeight: '700', color: getSeverityColor(severity) }}>
                  {intelligence.risks.riskCount[severity.toLowerCase()]}
                </div>
                <div style={{ fontSize: '14px', color: '#94a3b8', marginTop: '5px' }}>
                  {severity} Severity Risks
                </div>
              </div>
            ))}
          </div>

          {/* Risk Heatmap */}
          <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#f1f5f9' }}>
            <AlertTriangle size={24} color="#f87171" />
            Risk Heatmap
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px' }}>
            {intelligence.risks.risks.map((risk, idx) => (
              <div key={idx} className="glass-card" style={{
                borderLeft: `5px solid ${getSeverityColor(risk.severity)}`,
                transition: 'transform 0.2s',
                cursor: 'pointer'
              }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '20px' }}>{getSeverityIcon(risk.severity)}</span>
                      <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0, color: '#f1f5f9' }}>
                        {risk.title}
                      </h3>
                    </div>
                    <div style={{
                      display: 'inline-block',
                      background: 'rgba(30, 41, 59, 0.5)',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#94a3b8',
                      marginBottom: '12px',
                      border: '1px solid rgba(148, 163, 184, 0.2)'
                    }}>
                      {risk.category}
                    </div>
                    <p style={{ fontSize: '15px', color: '#cbd5e1', marginBottom: '12px' }}>
                      {risk.description}
                    </p>
                    <div style={{ 
                      background: 'rgba(251, 191, 36, 0.25)', 
                      padding: '12px', 
                      borderRadius: '6px',
                      border: '1px solid rgba(251, 191, 36, 0.4)',
                      marginBottom: '12px'
                    }}>
                      <strong style={{ color: '#fbbf24' }}>Impact:</strong>
                      <span style={{ color: '#cbd5e1', marginLeft: '8px' }}>{risk.impact}</span>
                    </div>
                    <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>
                      <strong style={{ color: '#cbd5e1' }}>Source:</strong> {risk.sourceClause}
                    </div>
                    <div style={{ 
                      background: 'rgba(52, 211, 153, 0.25)', 
                      padding: '10px', 
                      borderRadius: '6px',
                      border: '1px solid rgba(52, 211, 153, 0.4)'
                    }}>
                      <strong style={{ color: '#34d399' }}>💡 Mitigation:</strong>
                      <span style={{ color: '#cbd5e1', marginLeft: '8px' }}>{risk.mitigation}</span>
                    </div>
                  </div>
                  <div style={{
                    background: getSeverityColor(risk.severity),
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '14px',
                    marginLeft: '15px',
                    whiteSpace: 'nowrap'
                  }}>
                    {risk.severity}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Recommended Actions */}
          <div className="glass-card" style={{ marginTop: '20px', background: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.4)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={20} />
              Recommended Mitigation Actions
            </h3>
            <ul style={{ margin: 0, paddingLeft: '20px', color: '#cbd5e1' }}>
              {intelligence.risks.recommendedActions.map((action, idx) => (
                <li key={idx} style={{ marginBottom: '8px', fontSize: '15px' }}>{action}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {activeSection === 'deadlines' && (
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#f1f5f9' }}>
            <Clock size={24} color="#60a5fa" />
            Key Deadlines Timeline
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px' }}>
            {intelligence.summary.keyDeadlines.map((deadline, idx) => (
              <div key={idx} className="glass-card" style={{
                borderLeft: `5px solid ${
                  deadline.priority === 'Critical' ? '#f87171' :
                  deadline.priority === 'High' ? '#fbbf24' : '#60a5fa'
                }`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0, color: '#f1f5f9' }}>
                        {deadline.type}
                      </h3>
                      <span style={{
                        background: deadline.priority === 'Critical' ? '#f87171' :
                                   deadline.priority === 'High' ? '#fbbf24' : '#60a5fa',
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {deadline.priority}
                      </span>
                    </div>
                    <p style={{ fontSize: '15px', color: '#cbd5e1', marginBottom: '8px' }}>
                      {deadline.description}
                    </p>
                    {deadline.recurring && (
                      <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                        <strong style={{ color: '#cbd5e1' }}>Frequency:</strong> {deadline.recurring}
                      </div>
                    )}
                  </div>
                  <div style={{ 
                    textAlign: 'right',
                    padding: '15px',
                    background: 'rgba(96, 165, 250, 0.15)',
                    borderRadius: '8px',
                    marginLeft: '15px',
                    border: '1px solid rgba(96, 165, 250, 0.3)'
                  }}>
                    <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '5px' }}>
                      {deadline.date ? 'Due Date' : 'Deadline'}
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9' }}>
                      {deadline.date || deadline.deadline}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'hotspots' && (
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#f1f5f9' }}>
            <Target size={24} color="#60a5fa" />
            Negotiation Hotspots
          </h2>
          <div className="glass-card" style={{ marginBottom: '20px', background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(254, 243, 199, 0.1) 100%)', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
            <p style={{ fontSize: '16px', marginBottom: '15px', color: '#cbd5e1' }}>
              <strong style={{ color: '#fbbf24' }}>🎯 Strategic Focus:</strong> The following clauses present the highest opportunity for favorable negotiation. 
              Click "Negotiate" in the Review tab to see borrower-friendly alternatives.
            </p>
          </div>

          {/* Clause Dependency Graph Summary */}
          <div className="glass-card" style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#f1f5f9' }}>
              Clause Dependency Map
            </h3>
            <div style={{ 
              background: 'rgba(30, 41, 59, 0.5)', 
              padding: '20px', 
              borderRadius: '8px',
              marginBottom: '15px',
              border: '1px solid rgba(148, 163, 184, 0.2)'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '15px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#60a5fa' }}>
                    {intelligence.clauseGraph.summary.totalClauses}
                  </div>
                  <div style={{ fontSize: '14px', color: '#94a3b8' }}>Total Clauses</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#60a5fa' }}>
                    {intelligence.clauseGraph.summary.relationships}
                  </div>
                  <div style={{ fontSize: '14px', color: '#94a3b8' }}>Dependencies</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#f87171' }}>
                    {intelligence.clauseGraph.summary.criticalPaths.length}
                  </div>
                  <div style={{ fontSize: '14px', color: '#94a3b8' }}>Critical Paths</div>
                </div>
              </div>
              <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>
                Changes to any clause may impact related provisions. Use "Show Impact" to analyze downstream effects.
              </p>
            </div>

            {/* Critical Paths */}
            <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px', color: '#f87171' }}>
              ⚠️ Critical Default Triggers
            </h4>
            {intelligence.clauseGraph.summary.criticalPaths.map((path, idx) => (
              <div key={idx} style={{
                background: 'rgba(248, 113, 113, 0.15)',
                padding: '12px',
                borderRadius: '6px',
                border: '1px solid rgba(248, 113, 113, 0.4)',
                marginBottom: '8px'
              }}>
                <div style={{ fontWeight: '600', marginBottom: '4px', color: '#f87171' }}>
                  {path.path}
                </div>
                <div style={{ fontSize: '14px', color: '#94a3b8' }}>
                  {path.description}
                </div>
              </div>
            ))}
          </div>

          {/* High-Priority Negotiation Items */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', color: '#f1f5f9' }}>
              High-Priority Negotiation Opportunities
            </h3>
            {intelligence.summary.highRiskClauses.map((item, idx) => (
              <div key={idx} style={{
                padding: '15px',
                background: 'rgba(30, 41, 59, 0.5)',
                borderRadius: '8px',
                marginBottom: '12px',
                border: '1px solid rgba(96, 165, 250, 0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '5px', color: '#f1f5f9' }}>
                      {item.clause}
                    </h4>
                    <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
                      {item.section}
                    </div>
                    <div style={{ fontSize: '15px', color: '#cbd5e1' }}>
                      {item.risk}
                    </div>
                  </div>
                  <button className="btn-gradient" style={{
                    marginLeft: '15px',
                    whiteSpace: 'nowrap'
                  }}>
                    View Alternatives
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Intelligence;
