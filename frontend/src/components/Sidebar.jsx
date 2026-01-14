import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Upload, 
  FileText, 
  TrendingUp, 
  Settings,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Upload Document', href: '/upload', icon: Upload },
    { name: 'Documents', href: '/', icon: FileText },
    { name: 'Analytics', href: '#', icon: TrendingUp },
    { name: 'Settings', href: '#', icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <motion.div 
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="sidebar"
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: '256px',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(148, 163, 184, 0.15)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        padding: '24px 0',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Logo */}
      <div style={{ 
        padding: '0 24px 32px',
        borderBottom: '1px solid rgba(148, 163, 184, 0.15)'
      }}>
        <motion.div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
          whileHover={{ scale: 1.05 }}
        >
          <motion.div
            animate={{
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1.1, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Sparkles size={32} className="gradient-text" style={{ 
              stroke: 'url(#gradient)',
              fill: 'none',
              strokeWidth: 2
            }} />
            <svg width="0" height="0">
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--primary-600)" />
                  <stop offset="100%" stopColor="var(--purple-600)" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
          <div>
            <h1 className="gradient-text" style={{ 
              fontSize: '24px',
              fontWeight: 800,
              margin: 0,
              lineHeight: 1
            }}>
              FinForge
            </h1>
            <p style={{ 
              fontSize: '11px',
              color: '#94a3b8',
              margin: '4px 0 0',
              fontWeight: 500
            }}>
              Intelligent Loans
            </p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav style={{ 
        flex: 1,
        padding: '16px 12px',
        overflowY: 'auto'
      }}>
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          
          return (
            <Link
              key={item.name}
              to={item.href}
              style={{ textDecoration: 'none' }}
            >
              <motion.div
                whileHover={{ x: 4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  margin: '4px 0',
                  borderRadius: '12px',
                  background: active 
                    ? 'linear-gradient(135deg, var(--primary-600) 0%, var(--purple-600) 100%)'
                    : 'transparent',
                  color: active ? 'white' : '#cbd5e1',
                  fontWeight: active ? 600 : 500,
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: active ? '0 0 20px rgba(59, 130, 246, 0.3)' : 'none',
                }}
              >
                <Icon size={20} />
                <span>{item.name}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div style={{ 
        padding: '16px 24px',
        borderTop: '1px solid var(--glass-border-light)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '12px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--primary-500) 0%, var(--purple-500) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 700,
            fontSize: '16px'
          }}>
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ 
              fontWeight: 600,
              fontSize: '14px',
              color: 'var(--gray-900)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {user?.username || 'User'}
            </div>
            <div style={{ 
              fontSize: '12px',
              color: 'var(--gray-600)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {user?.role || 'Credit Analyst'}
            </div>
          </div>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          className="btn-glass"
          style={{
            width: '100%',
            justifyContent: 'center',
          }}
        >
          <LogOut size={16} />
          Logout
        </motion.button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
