import React from 'react';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import CosmicBackground from './CosmicBackground';

const Layout = ({ children, title, breadcrumbs }) => {
  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <CosmicBackground />
      
      <Sidebar />
      
      <div style={{ 
        marginLeft: '256px',
        minHeight: '100vh',
        position: 'relative',
        zIndex: 1
      }}>
        <TopBar title={title} breadcrumbs={breadcrumbs} />
        
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{
            padding: '32px',
          }}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
};

export default Layout;
