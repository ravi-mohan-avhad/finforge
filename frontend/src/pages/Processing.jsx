import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { FileText, Upload, Search, Database, CheckCircle, AlertCircle } from 'lucide-react';

function Processing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status, setStatus] = useState('uploading');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);

  const stages = [
    { id: 'uploading', label: 'Uploading', icon: Upload, color: '#667eea' },
    { id: 'extracting', label: 'Extracting Content', icon: FileText, color: '#9333ea' },
    { id: 'analyzing', label: 'Understanding Clauses', icon: Search, color: '#ffa500' },
    { id: 'structuring', label: 'Structuring Data', icon: Database, color: '#28a745' }
  ];

  useEffect(() => {
    processDocument();
  }, []);

  const processDocument = async () => {
    try {
      // Simulate stages
      setStatus('uploading');
      setProgress(25);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStatus('extracting');
      setProgress(50);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setStatus('analyzing');
      setProgress(75);
      
      // Actually process the document
      const result = await api.processDocument(id, user.id);
      
      if (result.success) {
        setStatus('structuring');
        setProgress(100);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Navigate to review screen
        navigate(`/review/${id}`);
      } else {
        throw new Error(result.error || 'Processing failed');
      }
    } catch (error) {
      console.error('Processing error:', error);
      setError(error.message);
      setStatus('error');
    }
  };

  const getCurrentStageIndex = () => {
    return stages.findIndex(s => s.id === status);
  };

  return (
    <Layout title="Processing Document">
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card"
          style={{ textAlign: 'center', padding: '60px 40px' }}
        >
          {error ? (
            <>
              <AlertCircle size={80} color="#f87171" style={{ marginBottom: '24px' }} />
              <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '12px', color: '#f87171' }}>
                Processing Failed
              </h2>
              <p style={{ color: '#94a3b8', marginBottom: '32px', fontSize: '16px' }}>
                {error}
              </p>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-glass" onClick={() => navigate('/')}>
                  Back to Dashboard
                </motion.button>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-gradient" onClick={() => window.location.reload()}>
                  Try Again
                </motion.button>
              </div>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '12px', color: '#f1f5f9' }}>
                Processing Document
              </h2>
              <p style={{ color: '#94a3b8', marginBottom: '48px', fontSize: '16px' }}>
                Extracting and structuring your loan agreement...
              </p>

              <div style={{ marginBottom: '48px' }}>
                {stages.map((stage, index) => {
                  const currentIndex = getCurrentStageIndex();
                  const isActive = index === currentIndex;
                  const isComplete = index < currentIndex;
                  const Icon = stage.icon;

                  return (
                    <motion.div
                      key={stage.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      style={{ marginBottom: '32px' }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '16px',
                        marginBottom: '12px'
                      }}>
                        <motion.div
                          animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                          transition={{ repeat: isActive ? Infinity : 0, duration: 2 }}
                          style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            background: isComplete ? stage.color : isActive ? `${stage.color}50` : 'rgba(30, 41, 59, 0.5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s',
                            border: `3px solid ${isActive ? stage.color : 'rgba(148, 163, 184, 0.3)'}`
                          }}
                        >
                          {isComplete ? (
                            <CheckCircle size={32} color="white" />
                          ) : (
                            <Icon size={32} color={isActive ? stage.color : '#94a3b8'} />
                          )}
                        </motion.div>
                        <div style={{ textAlign: 'left', flex: 1, maxWidth: '200px' }}>
                          <div style={{
                            fontSize: '16px',
                            fontWeight: '600',
                            color: isActive || isComplete ? stage.color : '#94a3b8'
                          }}>
                            {stage.label}
                          </div>
                          {isActive && (
                            <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '4px' }}>
                              In progress...
                            </div>
                          )}
                          {isComplete && (
                            <div style={{ fontSize: '13px', color: stage.color, marginTop: '4px' }}>
                              Complete
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div style={{ marginBottom: '24px' }}>
                <div style={{
                  width: '100%',
                  height: '8px',
                  background: 'rgba(30, 41, 59, 0.5)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  border: '1px solid rgba(148, 163, 184, 0.2)'
                }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5 }}
                    style={{
                      height: '100%',
                      background: 'linear-gradient(90deg, #60a5fa 0%, #9333ea 100%)'
                    }}
                  />
                </div>
                <div style={{ marginTop: '8px', color: '#cbd5e1', fontSize: '14px' }}>
                  {progress}% Complete
                </div>
              </div>

              <div style={{
                padding: '16px',
                background: 'rgba(30, 41, 59, 0.5)',
                borderRadius: '8px',
                fontSize: '14px',
                color: '#cbd5e1',
                border: '1px solid rgba(148, 163, 184, 0.2)'
              }}>
                💡 <strong style={{ color: '#f1f5f9' }}>Pro Tip:</strong> This process typically takes 10-30 seconds depending on document size
              </div>
            </>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}

export default Processing;
