import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Zap, Brain, Shield } from 'lucide-react';

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header style={{
      background: 'white',
      borderBottom: '2px solid #dee2e6',
      marginBottom: '32px'
    }}>
      {/* Main Header */}
      <div style={{ padding: '16px 0' }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}
              onClick={() => navigate('/')}>
            <div style={{
              width: '40px',
              height: '40px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{ fontSize: '20px', fontWeight: '700', color: 'white' }}>FF</span>
            </div>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>FinForge</h1>
              <p style={{ 
                fontSize: '11px', 
                color: '#667eea', 
                margin: '2px 0 0 0',
                fontWeight: '600',
                letterSpacing: '0.5px'
              }}>
                From Static Contract to Intelligent, Negotiable Financial Instrument
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <User size={18} />
              <div>
                <div style={{ fontSize: '14px', fontWeight: '600' }}>{user?.username}</div>
                <div style={{ fontSize: '12px', color: '#6c757d' }}>{user?.role}</div>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ padding: '8px 16px' }}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Feature Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '10px 0'
      }}>
        <div className="container" style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '30px',
          flexWrap: 'wrap'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            color: 'white',
            fontSize: '13px',
            fontWeight: '600'
          }}>
            <Brain size={18} />
            <span>AI-Powered Deal Intelligence</span>
          </div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            color: 'white',
            fontSize: '13px',
            fontWeight: '600'
          }}>
            <Zap size={18} />
            <span>Negotiation-Ready</span>
          </div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            color: 'white',
            fontSize: '13px',
            fontWeight: '600'
          }}>
            <Shield size={18} />
            <span>Change Impact Aware</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
