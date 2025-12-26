import React from 'react'
import ReactDOM from 'react-dom/client'
import InstagramRecap from './index.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import './index.css'

console.log('🚀 App starting...');
console.log('React version:', React.version);

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error('❌ Root element not found!');
  throw new Error('Root element not found');
}

console.log('✅ Root element found');

const root = ReactDOM.createRoot(rootElement);

console.log('✅ React root created');

try {
  console.log('🎨 Rendering InstagramRecap component...');
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <InstagramRecap />
      </ErrorBoundary>
    </React.StrictMode>
  );
  console.log('✅ Component rendered');
} catch (error) {
  console.error('❌ Error during render:', error);
  root.render(
    <div style={{ padding: '40px', color: 'red', fontFamily: 'system-ui' }}>
      <h1>Render Error</h1>
      <pre>{error.toString()}</pre>
      <pre>{error.stack}</pre>
    </div>
  );
}

