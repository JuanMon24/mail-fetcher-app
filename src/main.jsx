import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HomeButton } from './components/molecules/HomeButton.jsx';
import { GlobalProvider } from './context/global.context.jsx';
import App from './App.jsx';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename="/toolbox/mail-fetcher-app">
    <StrictMode>
      <GlobalProvider>
        <HomeButton />
        <App />
      </GlobalProvider>
    </StrictMode>
  </BrowserRouter>
);
