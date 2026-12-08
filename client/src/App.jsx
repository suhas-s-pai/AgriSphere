import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LocationProvider } from './context/LocationContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import AuthModal from './components/marketplace/AuthModal.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import DashboardPage from './pages/dashboard/DashboardPage.jsx';
import CropsPage from './pages/crops/CropsPage.jsx';
import CropDetailsPage from './pages/crops/CropDetailsPage.jsx';
import WeatherPage from './pages/weather/WeatherPage.jsx';
import MarketPage from './pages/market/MarketPage.jsx';
import ToolsPage from './pages/tools/ToolsPage.jsx';
import DiseasesPage from './pages/diseases/DiseasesPage.jsx';
import DiseaseDetailsPage from './pages/diseases/DiseaseDetailsPage.jsx';
import SoilPage from './pages/soil/SoilPage.jsx';
import SchemesPage from './pages/schemes/SchemesPage.jsx';
import MarketplacePage from './pages/marketplace/MarketplacePage.jsx';
import MapsPage from './pages/maps/MapsPage.jsx';
import KnowledgePage from './pages/knowledge/KnowledgePage.jsx';
import FarmPage from './pages/farm/FarmPage.jsx';
import NotificationsPage from './pages/notifications/NotificationsPage.jsx';
import HelpPage from './pages/help/HelpPage.jsx';
import ChatbotPage from './pages/chatbot/ChatbotPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import AuthCallbackPage from './pages/auth/AuthCallbackPage.jsx';
import OnboardingPage from './pages/auth/OnboardingPage.jsx';
import FaceVerifyPage from './pages/auth/FaceVerifyPage.jsx';
import FieldRegistrationPage from './pages/fields/FieldRegistrationPage.jsx';
import SelectFieldPage from './pages/fields/SelectFieldPage.jsx';

function App() {
  return (
    <ErrorBoundary title="AgriSphere System Error">
      <AuthProvider>
        <LocationProvider>
          <CartProvider>
            <AuthModal />
            <Router>
              <Routes>
                {/* Unified Google OAuth Authentication, Combined Onboarding, Face Verification & Field Registration */}
                <Route
                  path="/login"
                  element={
                    <ErrorBoundary title="Sign In Error">
                      <LoginPage />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/signup"
                  element={
                    <ErrorBoundary title="Sign In Error">
                      <LoginPage />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <ErrorBoundary title="Sign In Error">
                      <LoginPage />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/auth/callback"
                  element={
                    <ErrorBoundary title="Google Authentication Error">
                      <AuthCallbackPage />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/onboarding"
                  element={
                    <ErrorBoundary title="Account Setup Error">
                      <OnboardingPage />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/face-verify"
                  element={
                    <ErrorBoundary title="Face Verification Error">
                      <FaceVerifyPage />
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/select-field"
                  element={
                    <ErrorBoundary title="Field Selection Error">
                      <ProtectedRoute allowWithoutSelectedField>
                        <SelectFieldPage />
                      </ProtectedRoute>
                    </ErrorBoundary>
                  }
                />
                <Route
                  path="/field-registration"
                  element={
                    <ErrorBoundary title="Field Registration Error">
                      <ProtectedRoute allowWithoutFields allowWithoutSelectedField>
                        <FieldRegistrationPage />
                      </ProtectedRoute>
                    </ErrorBoundary>
                  }
                />
                <Route path="/forgot-password" element={<Navigate to="/login" replace />} />
                <Route path="/reset-password" element={<Navigate to="/login" replace />} />

                {/* Main Application with Sidebar & Header Layout */}
                <Route
                  path="/"
                  element={
                    <ErrorBoundary title="AgriSphere Layout Error">
                      <MainLayout />
                    </ErrorBoundary>
                  }
                >
                  {/* Publicly Accessible Overview & Educational Pages (No personal/location data before login) */}
                  <Route index element={<ErrorBoundary title="Dashboard Error"><DashboardPage /></ErrorBoundary>} />
                  <Route path="dashboard" element={<ErrorBoundary title="Dashboard Error"><DashboardPage /></ErrorBoundary>} />
                  <Route path="crops" element={<ErrorBoundary title="Crop Guide Error"><CropsPage /></ErrorBoundary>} />
                  <Route path="crops/:cropId" element={<ErrorBoundary title="Crop Details Error"><CropDetailsPage /></ErrorBoundary>} />
                  <Route path="farming-tools" element={<ErrorBoundary title="Farming Tools Error"><ToolsPage /></ErrorBoundary>} />
                  <Route path="tools-maps" element={<ErrorBoundary title="Farming Tools Error"><ToolsPage /></ErrorBoundary>} />
                  <Route path="diseases-pests" element={<ErrorBoundary title="Diseases & Pests Error"><DiseasesPage /></ErrorBoundary>} />
                  <Route path="diseases-pests/:issueId" element={<ErrorBoundary title="Disease & Pest Details Error"><DiseaseDetailsPage /></ErrorBoundary>} />
                  <Route path="soil-fertilizers" element={<ErrorBoundary title="Soil Health Error"><SoilPage /></ErrorBoundary>} />
                  <Route path="government-schemes" element={<ErrorBoundary title="Schemes Error"><SchemesPage /></ErrorBoundary>} />
                  <Route path="marketplace" element={<ErrorBoundary title="Marketplace Error"><MarketplacePage /></ErrorBoundary>} />
                  <Route path="knowledge-hub" element={<ErrorBoundary title="Knowledge Hub Error"><KnowledgePage /></ErrorBoundary>} />
                  <Route path="help-support" element={<ErrorBoundary title="Helpdesk Error"><HelpPage /></ErrorBoundary>} />

                  {/* Protected Farmer & Active-Field Pages (Require Auth + Onboarding + Face Verification + Registered Field) */}
                  <Route
                    path="weather"
                    element={
                      <ErrorBoundary title="Weather Forecast Error">
                        <ProtectedRoute>
                          <WeatherPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="market-prices"
                    element={
                      <ErrorBoundary title="Market Prices Error">
                        <ProtectedRoute>
                          <MarketPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="maps-nearby"
                    element={
                      <ErrorBoundary title="Maps & Services Error">
                        <ProtectedRoute>
                          <MapsPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="maps"
                    element={
                      <ErrorBoundary title="Maps & Services Error">
                        <ProtectedRoute>
                          <MapsPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="my-farm"
                    element={
                      <ErrorBoundary title="Farm Records Error">
                        <ProtectedRoute allowWithoutFields allowWithoutSelectedField>
                          <FarmPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="farm"
                    element={
                      <ErrorBoundary title="Farm Records Error">
                        <ProtectedRoute allowWithoutFields allowWithoutSelectedField>
                          <FarmPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="ai-chatbot"
                    element={
                      <ErrorBoundary title="AI Assistant Error">
                        <ProtectedRoute>
                          <ChatbotPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route
                    path="notifications"
                    element={
                      <ErrorBoundary title="Notifications Error">
                        <ProtectedRoute>
                          <NotificationsPage />
                        </ProtectedRoute>
                      </ErrorBoundary>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Router>
          </CartProvider>
        </LocationProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
