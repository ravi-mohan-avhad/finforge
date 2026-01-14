import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import Layout from '../components/Layout';
import { 
  FileText, 
  Upload, 
  CheckCircle, 
  Clock, 
  PlusCircle, 
  Search, 
  TrendingUp, 
  BarChart3,
  Eye,
  Edit3,
  Brain,
  Zap,
  Shield,
  Sparkles
} from 'lucide-react';

function Dashboard() {
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    try {
      const [docsResult, statsResult] = await Promise.all([
        api.getDocuments(filter !== 'all' ? { status: filter } : {}),
        api.getDashboardStats()
      ]);

      if (docsResult.success) {
        setDocuments(docsResult.documents);
      }
      if (statsResult.success) {
        setStats(statsResult.stats);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      draft: { className: 'badge-info', label: 'Draft' },
      processing: { className: 'badge-warning', label: 'Processing' },
      extracting: { className: 'badge-warning', label: 'Extracting' },
      analyzing: { className: 'badge-warning', label: 'Analyzing' },
      review: { className: 'badge-info', label: 'Review' },
      approved: { className: 'badge-success', label: 'Approved' },
      error: { className: 'badge-danger', label: 'Error' }
    };
    return badges[status] || badges['draft'];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const StatCard = ({ title, value, icon: Icon, gradient, delay }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="glass-card"
      style={{ 
        height: '140px',
        position: 'relative',
        overflow: 'hidden'
      }}
      whileHover={{ scale: 1.02, y: -4 }}
    >
      <div style={{ 
        position: 'absolute',
        top: 0,
        right: 0,
        width: '140px',
        height: '140px',
        background: gradient,
        borderRadius: '50%',
        filter: 'blur(40px)',
        opacity: 0.15,
        transform: 'translate(30%, -30%)'
      }} />
      
      <div style={{ 
        position: 'relative',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
          marginBottom: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: gradient,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)'
          }}>
            <Icon size={24} color="white" strokeWidth={2} />
          </div>
          <div style={{ 
            fontSize: '14px', 
            fontWeight: 500,
            color: '#cbd5e1'
          }}>
            {title}
          </div>
        </div>
        
        <div style={{ 
          fontSize: '36px', 
          fontWeight: 700,
          color: '#f1f5f9',
          lineHeight: 1,
          textShadow: '0 0 20px rgba(59, 130, 246, 0.3)'
        }}>
          {value}
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center',
          minHeight: '400px' 
        }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            style={{
              width: '48px',
              height: '48px',
              border: '3px solid transparent',
              borderTop: '3px solid var(--primary-600)',
              borderRadius: '50%',
              marginBottom: '16px'
            }}
          />
          <p style={{ color: '#cbd5e1', fontSize: '15px' }}>Loading dashboard...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <h1 className="gradient-text" style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>
            Dashboard
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '15px' }}>
            Manage and monitor loan document processing with AI intelligence
          </p>
        </motion.div>

        {/* AI Features Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card"
          style={{
            marginBottom: '32px',
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%)',
            border: '1px solid rgba(102, 126, 234, 0.3)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div style={{
            position: 'absolute',
            top: '-50%',
            right: '-20%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(102, 126, 234, 0.3) 0%, transparent 70%)',
            borderRadius: '50%',
            filter: 'blur(60px)'
          }} />
          
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Sparkles size={28} className="gradient-text" />
              <h3 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }} className="gradient-text">
                AI Intelligence Features Available
              </h3>
            </div>
            
            <p style={{ marginBottom: '20px', color: '#cbd5e1', fontSize: '15px' }}>
              Click on any processed document below to access advanced AI capabilities:
            </p>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '16px' 
            }}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="glass-card-sm"
                style={{ 
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(148, 163, 184, 0.3)'
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'start' }}>
                  <Brain size={20} style={{ color: '#60a5fa', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '4px', color: '#f1f5f9' }}>
                      Intelligence Tab
                    </div>
                    <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
                      Risk analysis, executive summaries, negotiation hotspots
                    </div>
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="glass-card-sm"
                style={{ 
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(148, 163, 184, 0.3)'
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'start' }}>
                  <Zap size={20} style={{ color: '#fbbf24', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '4px', color: '#f1f5f9' }}>
                      Negotiate Button
                    </div>
                    <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
                      Get 3 AI-powered alternatives for any clause
                    </div>
                  </div>
                </div>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="glass-card-sm"
                style={{ 
                  background: 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(148, 163, 184, 0.3)'
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'start' }}>
                  <Shield size={20} style={{ color: '#34d399', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '4px', color: '#f1f5f9' }}>
                      Impact Analysis
                    </div>
                    <div style={{ fontSize: '13px', color: '#cbd5e1' }}>
                      See which clauses are affected by changes
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        {stats && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginBottom: '32px'
          }}>
            <StatCard 
              title="Total Documents" 
              value={stats.total} 
              icon={FileText} 
              gradient="linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%)"
              delay={0.2}
            />
            <StatCard 
              title="In Review" 
              value={stats.inReview} 
              icon={Clock} 
              gradient="linear-gradient(135deg, var(--warning-500) 0%, var(--warning-600) 100%)"
              delay={0.3}
            />
            <StatCard 
              title="Approved" 
              value={stats.approved} 
              icon={CheckCircle} 
              gradient="linear-gradient(135deg, var(--success-500) 0%, var(--success-600) 100%)"
              delay={0.4}
            />
            <StatCard 
              title="Processing" 
              value={stats.processing} 
              icon={TrendingUp} 
              gradient="linear-gradient(135deg, var(--info-500) 0%, var(--info-600) 100%)"
              delay={0.5}
            />
          </div>
        )}

        {/* Documents Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card"
        >
          {/* Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <h3 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Documents</h3>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-gradient"
              onClick={() => navigate('/upload')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 600
              }}
            >
              <PlusCircle size={20} />
              <span>New Document</span>
            </motion.button>
          </div>

          {/* Filter Buttons */}
          <div style={{ marginBottom: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {['all', 'review', 'approved', 'processing'].map((f, index) => (
              <motion.button
                key={f}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter(f)}
                className={filter === f ? 'btn-gradient' : 'btn-glass'}
                style={{
                  padding: '8px 20px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  fontSize: '14px'
                }}
              >
                {f}
              </motion.button>
            ))}
          </div>

          {/* Documents List */}
          {documents.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '80px 20px',
              color: '#94a3b8'
            }}>
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.3 }}
                transition={{ duration: 0.5 }}
              >
                <Upload size={64} style={{ marginBottom: '16px' }} />
              </motion.div>
              <p style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: '#cbd5e1' }}>
                No documents found
              </p>
              <p style={{ marginBottom: '24px', fontSize: '15px' }}>
                Upload your first loan document to get started with AI analysis
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="btn-gradient"
                onClick={() => navigate('/upload')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600
                }}
              >
                <PlusCircle size={20} />
                <span>Upload Document</span>
              </motion.button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(0, 0, 0, 0.05)' }}>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#94a3b8' }}>
                      Name
                    </th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#94a3b8' }}>
                      Borrower
                    </th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#94a3b8' }}>
                      Status
                    </th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#94a3b8' }}>
                      Version
                    </th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#94a3b8' }}>
                      Created
                    </th>
                    <th style={{ padding: '16px 12px', textAlign: 'left', fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#94a3b8' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc, index) => (
                    <tr
                      key={doc.id}
                      style={{ 
                        borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
                        transition: 'background-color 0.3s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(102, 126, 234, 0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: '16px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--purple-600) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <FileText size={18} color="white" />
                          </div>
                          <span style={{ fontWeight: 600, color: '#e2e8f0' }}>{doc.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '16px 12px', color: '#94a3b8' }}>
                        {doc.borrower || '-'}
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <span className={`badge ${getStatusBadge(doc.status).className}`}>
                          {getStatusBadge(doc.status).label}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px', color: '#94a3b8' }}>
                        v{doc.version}
                      </td>
                      <td style={{ padding: '16px 12px', color: '#94a3b8' }}>
                        {formatDate(doc.created_at)}
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="btn-glass"
                          style={{ 
                            padding: '8px 16px',
                            fontSize: '13px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            fontWeight: 600
                          }}
                          onClick={() => {
                            if (doc.status === 'review') {
                              navigate(`/review/${doc.id}`);
                            } else {
                              navigate(`/loan/${doc.id}`);
                            }
                          }}
                        >
                          {doc.status === 'review' ? <Edit3 size={16} /> : <Eye size={16} />}
                          <span>{doc.status === 'review' ? 'Review' : 'View'}</span>
                        </motion.button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}

export default Dashboard;
