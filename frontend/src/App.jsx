import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ParcelProvider } from './context/ParcelContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import NavBar from './components/NavBar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookParcelPage from './pages/BookParcelPage.jsx';
import MyParcelsPage from './pages/MyParcelsPage.jsx';

const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

function AppShell() {
  return <><NavBar /><main className="page-wrap"><Routes>
    <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
    <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
    <Route path="/agent" element={<ProtectedRoute agentOnly><Suspense fallback={<div className="loading-card">Loading agent tools...</div>}><AgentPanel /></Suspense></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/my-parcels" replace />} />
  </Routes></main></>;
}

export default function App() {
  return <AuthProvider><ParcelProvider><BrowserRouter><Routes>
    <Route path="/" element={<LoginPage />} />
    <Route path="/*" element={<AppShell />} />
  </Routes></BrowserRouter></ParcelProvider></AuthProvider>;
}
