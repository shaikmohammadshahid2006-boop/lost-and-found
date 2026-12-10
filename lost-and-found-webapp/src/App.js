import React, { Suspense, lazy, useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import Navbar from "./Navbar/Navbar";
import Footer from "./Footer/Footer";
import GoToTop from "./go-to-top/GoToTop";
import ProtectedRoute from './ProtectedRoute';
import Confirm from './confirmation_page/Confirm';
import { AuthProvider, useAuth } from './AuthContext';
import './App.css';

const FeedbackForm = lazy(() => import("./feedback/FeedbackForm"));
const HelpUs = lazy(() => import("./help-us-find-page/HelpUs"));
const AboutUs = lazy(() => import("./About/AboutUs"));
const Home = lazy(() => import("./home-page/Home"));
const LostUpload = lazy(() => import('./lost-details-upload-page/LostUpload'));
const FoundUpload = lazy(() => import('./found-item-details-page/FoundUpload'));
const ItemDetails = lazy(() => import("./item-gallery-details/ItemDetails"));
const ItemGallery = lazy(() => import("./items-gallery/ItemGallery"));
const CategorySelection = lazy(() => import("./items-gallery/CategorySelection"));
const Login = lazy(() => import("./login-page/Login"));
const Faq = lazy(() => import("./faq/Faq"));
const MyActivity = lazy(() => import("./my-activity/MyActivity"));

const PageLoader = () => (
  <Box
    sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}
    role="status"
    aria-live="polite"
    aria-label="Loading page"
  >
    <CircularProgress color="secondary" />
  </Box>
);

const App = () => {
  const [theme, setTheme] = useState('light');
  const toggleTheme = (currentTheme) => {
    setTheme(currentTheme === 'light' ? 'dark' : 'light');
  };

  const [showConfirmPage, setShowConfirmPage] = useState(false);

  const showConfirm = (value) => {
    setShowConfirmPage(value);
  };

  return (
    <AuthProvider>
      <Router>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {showConfirmPage ? (
          <main id="main-content" tabIndex={-1}>
            <Confirm func={showConfirm} />
          </main>
        ) : (
          <>
            <Navbar toggleTheme={toggleTheme} theme={theme} />
            <main id="main-content" tabIndex={-1}>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Navigate to="/login" />} />
                  <Route path="/login" element={<Login theme={theme} />} />
                  <Route path="/reset-password" element={<Login theme={theme} initialMode="reset" />} />

                  <Route path="/about" element={<AboutUs theme={theme} />} />
                  <Route path="/faq" element={<Faq theme={theme} />} />

                  <Route path="/home" element={<ProtectedRoute><Home theme={theme} /></ProtectedRoute>} />
                  <Route path="/lost" element={<ProtectedRoute><LostUpload theme={theme} /></ProtectedRoute>} />
                  <Route path="/found" element={<ProtectedRoute><FoundUpload theme={theme} /></ProtectedRoute>} />
                  <Route path="/feedback" element={<ProtectedRoute><FeedbackForm theme={theme} /></ProtectedRoute>} />
                  <Route path="/items" element={<ProtectedRoute><CategorySelection theme={theme} /></ProtectedRoute>} />
                  <Route path="/items/:category" element={<ProtectedRoute><ItemGallery func={showConfirm} theme={theme} /></ProtectedRoute>} />
                  <Route path="/details/:id" element={<ProtectedRoute><ItemDetails func={showConfirm} theme={theme} /></ProtectedRoute>} />
                  <Route path="/helpusfind" element={<ProtectedRoute><HelpUs theme={theme} /></ProtectedRoute>} />
                  <Route path="/my-activity" element={<ProtectedRoute><MyActivity theme={theme} /></ProtectedRoute>} />

                  <Route path="/signout" element={<SignOut />} />
                </Routes>
              </Suspense>
            </main>
            <GoToTop />
            <Footer />
          </>
        )}
      </Router>
    </AuthProvider>
  );
};

const SignOut = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    signOut().finally(() => {
      navigate('/login', { replace: true });
    });
  }, [signOut, navigate]);

  return (
    <div className="container text-center my-5 py-5" role="status" aria-live="polite">
      <h1>Signing Out...</h1>
      <p>Please wait while we securely end your session.</p>
    </div>
  );
};

export default App;
