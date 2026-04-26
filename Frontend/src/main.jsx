import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import App from './App';
import Gallery from './Gallery'
import './index.css';
import AuthPage from './AuthPage';
import ChannelDetailPage from './ChannelDetailPage';
import GlobalSiteControls from './GlobalSiteControls';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import UserProfilePage from './UserProfilePage';
import TheBattleBeginsPage from './TheBattleBeginsPage';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SiteSettingsProvider>
      <AuthProvider>
        <Router>
          <GlobalSiteControls />
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <UserProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/channels/:slug" element={<ChannelDetailPage />} />
            <Route path="/channels/tbb/chapters" element={<TheBattleBeginsPage />} />
          </Routes>
        </Router>
      </AuthProvider>
    </SiteSettingsProvider>
  </React.StrictMode>
);
