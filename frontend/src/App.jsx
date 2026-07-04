import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import PlaceholderPage from './components/PlaceholderPage';
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Daily from './pages/Daily';
import PiggyBank from './pages/PiggyBank';
import Utang from './pages/Utang';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Standalone Wizard Route */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            }
          />

          {/* Protected Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/daily"
            element={
              <ProtectedRoute>
                <Layout>
                  <Daily />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/alkansya"
            element={
              <ProtectedRoute>
                <Layout>
                  <PiggyBank />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/utang"
            element={
              <ProtectedRoute>
                <Layout>
                  <Utang />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <ProtectedRoute>
                <Layout>
                  <Transactions />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/accounts"
            element={
              <ProtectedRoute>
                <Layout>
                  <PlaceholderPage title="Accounts" description="Manage your cash, bank accounts, and e-wallets" />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <Layout>
                  <PlaceholderPage title="Categories" description="Customize category designations for your income and expenses" />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/budgets"
            element={
              <ProtectedRoute>
                <Layout>
                  <PlaceholderPage title="Budgets" description="Set spending limits by category and track utilization rates" />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/goals"
            element={
              <ProtectedRoute>
                <Layout>
                  <PlaceholderPage title="Savings Goals" description="Target target savings milestones and deadline trajectories" />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/bills"
            element={
              <ProtectedRoute>
                <Layout>
                  <PlaceholderPage title="Bills" description="Schedule automatic bill alerts and recurring dues logs" />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subscriptions"
            element={
              <ProtectedRoute>
                <Layout>
                  <PlaceholderPage title="Subscriptions" description="Register SaaS subscriptions and billing renewal dates" />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Layout>
                  <PlaceholderPage title="Profile Settings" description="Update your personal details, monthly target salary, currency and zone details" />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Fallback redirection */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
