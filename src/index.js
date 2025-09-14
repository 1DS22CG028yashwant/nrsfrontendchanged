import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import HomeContextProvider from './Context/HomeContext';
import { LoaderProvider } from './Context/LoaderContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <div
      style={{
        backgroundImage: 'url("/images/pattern.png")',
        backgroundRepeat: 'repeat',
        backgroundSize: 'auto',
        backgroundAttachment: 'fixed',
        backgroundColor: '#fffaf5',
        minHeight: '100vh',
      }}
    >
      <HomeContextProvider>
        <LoaderProvider>
          <App />
        </LoaderProvider>
      </HomeContextProvider>
    </div>
  </React.StrictMode>
);

// Performance report (optional)
reportWebVitals();
