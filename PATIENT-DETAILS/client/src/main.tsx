// index.tsx (React 18 version)
import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css'; // Make sure this import exists
import App from './App';

const root = createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);