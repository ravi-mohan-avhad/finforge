import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Search, ChevronRight } from 'lucide-react';

const TopBar = ({ title, breadcrumbs = [] }) => {
  return (
    <motion.div
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        height: '64px',
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.15)',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 32px',
        gap: '24px',
      }}
    >
      {/* Breadcrumbs / Title */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
        {breadcrumbs.length > 0 ? (
          breadcrumbs.map((crumb, index) => (
            <React.Fragment key={index}>
              <span style={{ 
                fontSize: '14px', 
                color: index === breadcrumbs.length - 1 ? '#f1f5f9' : '#94a3b8',
                fontWeight: index === breadcrumbs.length - 1 ? 600 : 400
              }}>
                {crumb}
              </span>
              {index < breadcrumbs.length - 1 && (
                <ChevronRight size={16} style={{ color: '#64748b' }} />
              )}
            </React.Fragment>
          ))
        ) : (
          <h2 className="gradient-text" style={{ 
            fontSize: '20px',
            margin: 0,
          }}>
            {title}
          </h2>
        )}
      </div>

      {/* Search */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="glass-card-sm"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 16px',
          cursor: 'pointer',
          minWidth: '200px'
        }}
      >
        <Search size={18} style={{ color: '#94a3b8' }} />
        <span style={{ fontSize: '14px', color: '#94a3b8' }}>Search...</span>
      </motion.div>

      {/* Notifications */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="glass-card-sm"
        style={{
          width: '40px',
          height: '40px',
          padding: 0,
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative'
        }}
      >
        <Bell size={20} style={{ color: 'var(--gray-700)' }} />
        <span style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--danger-500) 0%, var(--pink-500) 100%)',
          boxShadow: '0 0 8px rgba(239, 68, 68, 0.5)'
        }} />
      </motion.button>
    </motion.div>
  );
};

export default TopBar;
