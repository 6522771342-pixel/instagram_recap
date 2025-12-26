import React from 'react';

export default function TestApp() {
  return (
    <div style={{ 
      padding: '40px', 
      fontFamily: 'system-ui',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      color: 'white'
    }}>
      <h1>React is Working! 🎉</h1>
      <p>If you see this, React is rendering correctly.</p>
      <p>Now let's check the main component...</p>
    </div>
  );
}

