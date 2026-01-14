import React from 'react';
import { motion } from 'framer-motion';

const CosmicBackground = () => {
  const orbs = [
    { size: 400, color: 'rgba(59, 130, 246, 0.25)', x: '10%', y: '20%', delay: 0 },
    { size: 350, color: 'rgba(168, 85, 247, 0.25)', x: '80%', y: '10%', delay: 2 },
    { size: 380, color: 'rgba(236, 72, 153, 0.20)', x: '60%', y: '70%', delay: 4 },
    { size: 300, color: 'rgba(34, 211, 238, 0.25)', x: '15%', y: '80%', delay: 1 },
    { size: 320, color: 'rgba(99, 102, 241, 0.20)', x: '85%', y: '60%', delay: 3 },
    { size: 360, color: 'rgba(16, 185, 129, 0.18)', x: '45%', y: '30%', delay: 5 },
    { size: 280, color: 'rgba(249, 115, 22, 0.18)', x: '25%', y: '50%', delay: 2.5 },
    { size: 340, color: 'rgba(147, 51, 234, 0.20)', x: '70%', y: '85%', delay: 1.5 },
  ];

  return (
    <div className="cosmic-background" style={{ 
      position: 'fixed', 
      inset: 0, 
      pointerEvents: 'none',
      zIndex: 0,
      overflow: 'hidden'
    }}>
      {orbs.map((orb, index) => (
        <motion.div
          key={index}
          className="cosmic-orb"
          style={{
            width: orb.size,
            height: orb.size,
            background: orb.color,
            left: orb.x,
            top: orb.y,
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -30, 20, 0],
            scale: [1, 1.1, 0.9, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: orb.delay,
          }}
        />
      ))}
    </div>
  );
};

export default CosmicBackground;
