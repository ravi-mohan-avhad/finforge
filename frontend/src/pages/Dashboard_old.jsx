import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import Header from '../components/Header';
import { FileCheck, Upload, CheckCircle, Clock, PlusCircle, Search, TrendingUp, BarChart3 } from 'lucide-react';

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
      draft: 'badge-draft',
      processing: 'badge-processing',
      extracting: 'badge-processing',
      analyzing: 'badge-processing',
      review: 'badge-review',
      approved: 'badge-approved',
      error: 'badge-error'
    };
    return badges[status] || 'badge-draft';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="card" style={{ 
      background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
      border: `2px solid ${color}30`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '14px', color: '#6c757d', marginBottom: '8px' }}>{title}</div>
          <div style={{ fontSize: '32px', fontWeight: '700', color }}>{value}</div>
        </div>
        <Icon size={48} color={color} style={{ opacity: 0.3 }} />
      </div>
    </div>
  );

  if (loading) {
    return (
      <>
        <Header />
        <div className="container" style={{ textAlign: 'center', padding: '100px 0' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <p style={{ marginTop: '16px', color: '#6c757d' }}>Loading dashboard...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="container">
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>
            Dashboard
          </h2>
          <p style={{ color: '#6c757d' }}>Manage and monitor loan document processing</p>
        </div>

        {/* New Features Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '24px',
          borderRadius: '12px',
          marginBottom: '24px',
          color: 'white'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <span style={{ fontSize: '24px' }}>🚀</span>
            <h3 style={{ fontSize: '20px', fontWeight: '700', margin: 0 }}>
              NEW: AI Intelligence Features Available!
            </h3>
          </div>
          <p style={{ margin: '0 0 16px 0', fontSize: '15px', opacity: 0.95 }}>
            Click on any processed document below to access:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '12px', borderRadius: '8px' }}>
              <strong>💡 Intelligence Tab</strong>
              <div style={{ fontSize: '13px', marginTop: '4px', opacity: 0.9 }}>
                Risk analysis, executive summaries, negotiation hotspots
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '12px', borderRadius: '8px' }}>
              <strong>🤝 Negotiate Button</strong>
              <div style={{ fontSize: '13px', marginTop: '4px', opacity: 0.9 }}>
                Get 3 AI alternatives for any clause in Review page
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.15)', padding: '12px', borderRadius: '8px' }}>
              <strong>📊 Impact Analysis</strong>
              <div style={{ fontSize: '13px', marginTop: '4px', opacity: 0.9 }}>
                See which clauses are affected by your changes
              </div>
            </div>
          </div>
        </div>

        {stats && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
            marginBottom: '32px'
          }}>
            <StatCard title="Total Documents" value={stats.total} icon={FileCheck} color="#667eea" />
            <StatCard title="In Review" value={stats.inReview} icon={Clock} color="#ffa500" />
            <StatCard title="Approved" value={stats.approved} icon={CheckCircle} color="#28a745" />
            <StatCard title="Processing" value={stats.processing} icon={TrendingUp} color="#17a2b8" />
          </div>
        )}

        <div className="card">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '20px', fontWeight: '600' }}>Documents</h3>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/upload')}
            >
              <PlusCircle size={20} />
              <span>New Document</span>
            </button>
          </div>

          <div style={{ marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {['all', 'review', 'approved', 'processing'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '8px 16px',
                  border: filter === f ? '2px solid #667eea' : '2px solid #dee2e6',
                  background: filter === f ? '#667eea15' : 'white',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: filter === f ? '600' : '400',
                  color: filter === f ? '#667eea' : '#6c757d',
                  textTransform: 'capitalize'
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {documents.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#6c757d'
            }}>
              <Upload size={64} style={{ opacity: 0.3, marginBottom: '16px' }} />
              <p style={{ fontSize: '18px', fontWeight: '500', marginBottom: '8px' }}>
                No documents found
              </p>
              <p style={{ marginBottom: '20px' }}>Upload your first loan document to get started</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/upload')}
              >
                <PlusCircle size={20} />
                <span>Upload Document</span>
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #dee2e6' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Borrower</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Version</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Created</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map(doc => (
                    <tr key={doc.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FileCheck size={18} color="#667eea" />
                          <span style={{ fontWeight: '500' }}>{doc.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px', color: '#6c757d' }}>{doc.borrower || '-'}</td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge ${getStatusBadge(doc.status)}`}>
                          {doc.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', color: '#6c757d' }}>v{doc.version}</td>
                      <td style={{ padding: '12px', color: '#6c757d' }}>{formatDate(doc.created_at)}</td>
                      <td style={{ padding: '12px' }}>
                        <button
                          className="btn btn-outline"
                          style={{ padding: '6px 12px', fontSize: '13px' }}
                          onClick={() => {
                            if (doc.status === 'review') {
                              navigate(`/review/${doc.id}`);
                            } else {
                              navigate(`/loan/${doc.id}`);
                            }
                          }}
                        >
                          <Search size={16} />
                          <span>{doc.status === 'review' ? 'Review' : 'View'}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
