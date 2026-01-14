import React, { useState, useEffect } from 'react';
import { X, TrendingDown, TrendingUp, Minus, CheckCircle, AlertTriangle } from 'lucide-react';
import { api } from '../utils/api';

function NegotiationDrawer({ isOpen, onClose, documentId, clauseData }) {
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState(null);

  useEffect(() => {
    if (isOpen && clauseData) {
      loadSuggestions();
    }
  }, [isOpen, clauseData]);

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const result = await api.getNegotiationSuggestions(
        documentId,
        clauseData.text,
        clauseData.type,
        clauseData.context
      );
      if (result.success) {
        setSuggestions(result.suggestions);
        setSelectedVersion(null);
      }
    } catch (error) {
      console.error('Error loading suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const getRiskColor = (riskLevel) => {
    if (typeof riskLevel === 'string') {
      if (riskLevel.includes('Low')) return '#28a745';
      if (riskLevel.includes('Medium')) return '#ffa500';
      if (riskLevel.includes('High')) return '#dc3545';
    }
    return '#6c757d';
  };

  const getMarketPositionColor = (position) => {
    switch (position) {
      case 'Aggressive': return '#dc3545';
      case 'Standard': return '#667eea';
      case 'Conservative': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getMarketPositionIcon = (position) => {
    switch (position) {
      case 'Aggressive': return <TrendingUp size={16} />;
      case 'Standard': return <Minus size={16} />;
      case 'Conservative': return <TrendingDown size={16} />;
      default: return null;
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 999,
          animation: 'fadeIn 0.2s'
        }}
      />

      {/* Drawer */}
      <div style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: '60%',
        maxWidth: '900px',
        background: 'white',
        boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideInRight 0.3s'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 30px',
          borderBottom: '2px solid #dee2e6',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>
              🤝 Negotiation Assistant
            </h2>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
              AI-powered clause alternatives with risk analysis
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto', padding: '30px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="spinner" style={{ margin: '0 auto' }}></div>
              <p style={{ marginTop: '20px', color: '#6c757d' }}>
                Generating negotiation alternatives...
              </p>
            </div>
          ) : suggestions ? (
            <>
              {/* Original Clause */}
              <div style={{
                background: '#f8f9fa',
                padding: '20px',
                borderRadius: '8px',
                marginBottom: '25px',
                borderLeft: '4px solid #6c757d'
              }}>
                <div style={{ 
                  fontSize: '12px', 
                  fontWeight: '600', 
                  color: '#6c757d', 
                  textTransform: 'uppercase',
                  marginBottom: '10px'
                }}>
                  Original Clause
                </div>
                <div style={{
                  fontSize: '15px',
                  lineHeight: '1.6',
                  color: '#495057',
                  fontFamily: 'Georgia, serif',
                  marginBottom: '15px'
                }}>
                  {suggestions.original.text}
                </div>
                <div style={{
                  background: 'white',
                  padding: '12px',
                  borderRadius: '6px',
                  fontSize: '14px',
                  color: '#6c757d'
                }}>
                  <strong>Analysis:</strong> {suggestions.original.analysis.marketPosition} • 
                  Negotiability: {suggestions.original.analysis.negotiability}
                </div>
              </div>

              {/* Alternatives */}
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '20px' }}>
                Alternative Versions
              </h3>

              {suggestions.alternatives.map((alt, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedVersion(idx)}
                  style={{
                    background: selectedVersion === idx ? '#f0f4ff' : 'white',
                    border: `2px solid ${selectedVersion === idx ? '#667eea' : '#dee2e6'}`,
                    padding: '20px',
                    borderRadius: '12px',
                    marginBottom: '15px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: selectedVersion === idx ? '0 4px 12px rgba(102, 126, 234, 0.15)' : 'none'
                  }}
                >
                  {/* Version Header */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    marginBottom: '15px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <h4 style={{ 
                        margin: 0, 
                        fontSize: '18px', 
                        fontWeight: '700',
                        color: '#212529'
                      }}>
                        {alt.version}
                      </h4>
                      <span style={{
                        background: getMarketPositionColor(alt.marketPosition),
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}>
                        {getMarketPositionIcon(alt.marketPosition)}
                        {alt.marketPosition}
                      </span>
                    </div>
                    {selectedVersion === idx && (
                      <CheckCircle size={24} style={{ color: '#667eea' }} />
                    )}
                  </div>

                  {/* Clause Text */}
                  <div style={{
                    background: selectedVersion === idx ? 'white' : '#f8f9fa',
                    padding: '15px',
                    borderRadius: '8px',
                    marginBottom: '15px',
                    fontSize: '14px',
                    lineHeight: '1.6',
                    color: '#495057',
                    fontFamily: 'Georgia, serif',
                    borderLeft: `3px solid ${getMarketPositionColor(alt.marketPosition)}`
                  }}>
                    {alt.text}
                  </div>

                  {/* Rationale */}
                  <div style={{
                    background: '#e7f3ff',
                    padding: '12px',
                    borderRadius: '6px',
                    marginBottom: '12px',
                    borderLeft: '3px solid #0066cc'
                  }}>
                    <strong style={{ color: '#0066cc' }}>💡 Rationale:</strong>
                    <span style={{ color: '#004085', marginLeft: '8px' }}>{alt.rationale}</span>
                  </div>

                  {/* Risk Impact */}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '10px',
                    marginBottom: '12px'
                  }}>
                    <div style={{
                      background: 'white',
                      padding: '12px',
                      borderRadius: '6px',
                      border: '2px solid #dee2e6'
                    }}>
                      <div style={{ 
                        fontSize: '11px', 
                        fontWeight: '600', 
                        color: '#6c757d',
                        textTransform: 'uppercase',
                        marginBottom: '5px'
                      }}>
                        Borrower Risk
                      </div>
                      <div style={{ 
                        fontSize: '15px', 
                        fontWeight: '600',
                        color: getRiskColor(alt.riskImpact.borrower)
                      }}>
                        {alt.riskImpact.borrower}
                      </div>
                    </div>
                    <div style={{
                      background: 'white',
                      padding: '12px',
                      borderRadius: '6px',
                      border: '2px solid #dee2e6'
                    }}>
                      <div style={{ 
                        fontSize: '11px', 
                        fontWeight: '600', 
                        color: '#6c757d',
                        textTransform: 'uppercase',
                        marginBottom: '5px'
                      }}>
                        Lender Risk
                      </div>
                      <div style={{ 
                        fontSize: '15px', 
                        fontWeight: '600',
                        color: getRiskColor(alt.riskImpact.lender)
                      }}>
                        {alt.riskImpact.lender}
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  {selectedVersion === idx && (
                    <button style={{
                      width: '100%',
                      padding: '12px',
                      background: '#667eea',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}>
                      Use This Version
                    </button>
                  )}
                </div>
              ))}

              {/* Comparison Summary */}
              {suggestions.comparison && (
                <div style={{
                  background: '#fff9e6',
                  padding: '20px',
                  borderRadius: '8px',
                  marginTop: '25px',
                  borderLeft: '4px solid #ffc107'
                }}>
                  <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '15px', color: '#856404' }}>
                    📊 Risk Spectrum Analysis
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {suggestions.comparison.riskSpectrum.map((item, idx) => (
                      <div key={idx} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px',
                        background: 'white',
                        borderRadius: '6px'
                      }}>
                        <span style={{ fontWeight: '600' }}>{item.version}</span>
                        <div style={{ display: 'flex', gap: '15px', fontSize: '13px' }}>
                          <span>Borrower: <strong style={{ color: getRiskColor(item.borrowerRisk) }}>
                            {item.borrowerRisk}
                          </strong></span>
                          <span>Lender: <strong style={{ color: getRiskColor(item.lenderRisk) }}>
                            {item.lenderRisk}
                          </strong></span>
                          {item.marketStandard && (
                            <span style={{ color: '#28a745', fontWeight: '600' }}>
                              ✓ Market Standard
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
              <p>No suggestions available</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '20px 30px',
          borderTop: '2px solid #dee2e6',
          background: '#f8f9fa',
          display: 'flex',
          justifyContent: 'space-between'
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 20px',
              background: 'white',
              border: '2px solid #dee2e6',
              borderRadius: '6px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            style={{
              padding: '10px 24px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
            disabled={selectedVersion === null}
          >
            Apply Selected Version
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
}

export default NegotiationDrawer;
