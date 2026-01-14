import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import Intelligence from './Intelligence';
import { Download, FileText, DollarSign, Users, Shield, Calendar, Code, Eye, CheckCircle, Lightbulb } from 'lucide-react';

function LoanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState(null);
  const [loanData, setLoanData] = useState(null);
  const [auditLog, setAuditLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDocument();
  }, [id]);

  const loadDocument = async () => {
    try {
      const result = await api.getDocument(id);
      if (result.success) {
        setDocument(result.document);
        setLoanData(result.loanData);
        setAuditLog(result.auditLog);
      }
    } catch (error) {
      console.error('Error loading document:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportJSON = () => {
    api.exportJSON(id);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Layout title="Loan Detail">
        <div style={{ textAlign: 'center', padding: '100px 0' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <p style={{ marginTop: '16px', color: '#cbd5e1' }}>Loading document...</p>
        </div>
      </Layout>
    );
  }

  if (!loanData) {
    return (
      <Layout title="Loan Detail">
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ color: '#f1f5f9' }}>Document not found</p>
          <button className="btn-gradient" onClick={() => navigate('/')}>
            Back to Dashboard
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Loan Detail">
      <div>
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{
            background: 'linear-gradient(135deg, rgba(96, 165, 250, 0.2) 0%, rgba(147, 51, 234, 0.2) 100%)',
            borderRadius: '12px',
            padding: '32px',
            marginBottom: '32px',
            border: '1px solid rgba(96, 165, 250, 0.3)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
                Digital Loan Object
              </div>
              <h1 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '16px', color: '#f1f5f9' }}>
                {loanData.deal.name}
              </h1>
              <div style={{ display: 'flex', gap: '24px', fontSize: '16px', color: '#cbd5e1' }}>
                <div>
                  <strong style={{ color: '#f1f5f9' }}>Borrower:</strong> {loanData.deal.borrower}
                </div>
                <div>
                  <strong style={{ color: '#f1f5f9' }}>Amount:</strong> {loanData.deal.currency} {loanData.deal.amount?.toLocaleString()}
                </div>
                <div>
                  <strong style={{ color: '#f1f5f9' }}>Status:</strong> <span className={`badge badge-${document.status}`}>{document.status}</span>
                </div>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-gradient"
              onClick={handleExportJSON}
            >
              <Download size={20} />
              <span>Export JSON</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Tabs */}
        <div style={{ marginBottom: '24px', borderBottom: '2px solid rgba(148, 163, 184, 0.2)' }}>
          <div style={{ display: 'flex', gap: '4px' }}>
            {[
              { id: 'overview', label: 'Overview', icon: FileText },
              { id: 'intelligence', label: 'Intelligence', icon: Lightbulb },
              { id: 'json', label: 'JSON View', icon: Code },
              { id: 'covenants', label: 'Covenants', icon: Shield },
              { id: 'audit', label: 'Audit Trail', icon: Calendar }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '12px 20px',
                    border: 'none',
                    background: activeTab === tab.id ? 'rgba(96, 165, 250, 0.15)' : 'transparent',
                    borderBottom: activeTab === tab.id ? '3px solid #60a5fa' : '3px solid transparent',
                    fontWeight: activeTab === tab.id ? '600' : '400',
                    color: activeTab === tab.id ? '#60a5fa' : '#94a3b8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.2s'
                  }}
                >
                  <Icon size={18} />
                  {tab.label}
                  {tab.id === 'intelligence' && (
                    <span style={{
                      background: '#fbbf24',
                      color: '#000',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: '700',
                      marginLeft: '4px'
                    }}>
                      NEW
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'intelligence' && <Intelligence />}
        
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
            {/* Deal Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card"
            >
              <div style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={20} color="#60a5fa" />
                Deal Summary
              </div>
              <div style={{ display: 'grid', gap: '16px' }}>
                {Object.entries(loanData.deal).map(([key, value]) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <span style={{ color: '#94a3b8', textTransform: 'capitalize' }}>
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span style={{ fontWeight: '600', color: '#f1f5f9' }}>
                      {key === 'amount' ? value?.toLocaleString() : value}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Pricing */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card"
            >
              <div style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DollarSign size={20} color="#34d399" />
                Pricing
              </div>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                  <span style={{ color: '#94a3b8' }}>Base Rate</span>
                  <span style={{ fontWeight: '600', color: '#f1f5f9' }}>{loanData.pricing.base_rate}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                  <span style={{ color: '#94a3b8' }}>Margin</span>
                  <span style={{ fontWeight: '600', color: '#f1f5f9' }}>{loanData.pricing.margin_bps} bps</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                  <span style={{ color: '#94a3b8' }}>Floor</span>
                  <span style={{ fontWeight: '600', color: '#f1f5f9' }}>{loanData.pricing.floor}%</span>
                </div>
                <div style={{
                  marginTop: '16px',
                  padding: '16px',
                  background: 'rgba(96, 165, 250, 0.15)',
                  borderRadius: '8px',
                  border: '1px solid rgba(96, 165, 250, 0.3)'
                }}>
                  <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '4px' }}>
                    All-in Rate
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#60a5fa' }}>
                    {loanData.pricing.base_rate} + {loanData.pricing.margin_bps}bps
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Parties */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card"
            >
              <div style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={20} color="#fbbf24" />
                Parties
              </div>
              <div>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '4px' }}>Borrower</div>
                  <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{loanData.parties.borrower}</div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '4px' }}>Administrative Agent</div>
                  <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{loanData.parties.agent}</div>
                </div>
                <div>
                  <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
                    Lenders ({loanData.parties.lenders?.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {loanData.parties.lenders?.map((lender, i) => (
                      <div key={i} style={{
                        padding: '8px 12px',
                        background: 'rgba(30, 41, 59, 0.5)',
                        borderRadius: '6px',
                        fontSize: '14px',
                        color: '#cbd5e1',
                        border: '1px solid rgba(148, 163, 184, 0.2)'
                      }}>
                        {lender}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* API Access */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card"
            >
              <div style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Code size={20} color="#a78bfa" />
                API Access
              </div>
              <div>
                <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '16px' }}>
                  Access this loan data programmatically via REST API
                </p>
                <div style={{
                  padding: '12px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '6px',
                  fontFamily: 'monospace',
                  fontSize: '13px',
                  marginBottom: '12px',
                  overflowX: 'auto',
                  color: '#34d399',
                  border: '1px solid rgba(148, 163, 184, 0.2)'
                }}>
                  GET /api/documents/{id}/export/json
                </div>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
                  <Eye size={18} />
                  <span>View API Documentation</span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'json' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card">
            <div style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Code size={20} color="#a78bfa" />
              JSON View
            </div>
            <pre style={{
              padding: '20px',
              background: 'rgba(30, 41, 59, 0.5)',
              borderRadius: '8px',
              overflow: 'auto',
              fontSize: '13px',
              fontFamily: 'monospace',
              lineHeight: '1.6',
              maxHeight: '600px',
              color: '#34d399',
              border: '1px solid rgba(148, 163, 184, 0.2)'
            }}>
              {JSON.stringify(loanData, null, 2)}
            </pre>
          </motion.div>
        )}

        {activeTab === 'covenants' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card">
            <div style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={20} color="#34d399" />
              Financial Covenants ({loanData.covenants?.length})
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#e2e8f0' }}>Covenant</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#e2e8f0' }}>Threshold</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#e2e8f0' }}>Frequency</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#e2e8f0' }}>Clause Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {loanData.covenants?.map((covenant, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                      <td style={{ padding: '12px', fontWeight: '600', color: '#f1f5f9' }}>{covenant.name}</td>
                      <td style={{ padding: '12px', color: '#cbd5e1' }}>{covenant.threshold}</td>
                      <td style={{ padding: '12px' }}>
                        <span className="badge badge-info">
                          {covenant.frequency}
                        </span>
                      </td>
                      <td style={{ padding: '12px', fontSize: '13px', color: '#94a3b8', maxWidth: '300px' }}>
                        {covenant.clause?.substring(0, 100)}...
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'audit' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card">
            <div style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={20} color="#60a5fa" />
              Audit Trail
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {auditLog.map((entry, index) => (
                <div key={index} style={{
                  display: 'flex',
                  gap: '16px',
                  padding: '16px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '8px',
                  borderLeft: '4px solid #60a5fa',
                  border: '1px solid rgba(96, 165, 250, 0.3)'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #60a5fa 0%, #9333ea 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: '600',
                    flexShrink: 0
                  }}>
                    <CheckCircle size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', marginBottom: '4px', textTransform: 'capitalize', color: '#f1f5f9' }}>
                      {entry.action.replace(/_/g, ' ')}
                    </div>
                    <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '4px' }}>
                      by {entry.user}
                    </div>
                    <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
                      {formatDate(entry.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}

export default LoanDetail;
