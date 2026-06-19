import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { DataProviderContext, provider } from './core/provider';

// Initialize seed data
provider.seedData();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <DataProviderContext.Provider value={provider}>
      <App />
    </DataProviderContext.Provider>
  </React.StrictMode>
);