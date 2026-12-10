import React, { useState, useEffect } from "react";
import FeedbackForm from "./feedback/FeedbackForm";
import Navbar from "./Navbar/Navbar";
import HelpUs from "./help-us-find-page/HelpUs";
import AboutUs from "./About/AboutUs";
import Home from "./home-page/Home";
import GoToTop from "./go-to-top/GoToTop";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import LostUpload from './lost-details-upload-page/LostUpload';
import FoundUpload from './found-item-details-page/FoundUpload';
import ItemDetails from "./item-gallery-details/ItemDetails";
import ItemGallery from "./items-gallery/ItemGallery";
import CategorySelection from "./items-gallery/CategorySelection";
import Login from "./login-page/Login";
import Faq from "./faq/Faq";
import Footer from "../src/Footer/Footer";
import ProtectedRoute from './ProtectedRoute';
import Confirm from './confirmation_page/Confirm';
import { AuthProvider, useAuth } from './AuthContext';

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
        {showConfirmPage ? (
          <Confirm func={showConfirm} />
        ) : (
          <>
            <Navbar toggleTheme={toggleTheme} theme={theme} />
            <Routes>
              <Route path="/" element={<Navigate to="/login" />} />
              <Route path="/login" element={<Login theme={theme} />} />
              <Route path="/reset-password" element={<Login theme={theme} initialMode="reset" />} />

              {/* Public informational routes */}
              <Route path="/about" element={<AboutUs theme={theme} />} />
              <Route path="/faq" element={<Faq theme={theme} />} />

              {/* Protected routes */}
              <Route path="/home" element={<ProtectedRoute><Home theme={theme} /></ProtectedRoute>} />
              <Route path="/lost" element={<ProtectedRoute><LostUpload theme={theme} /></ProtectedRoute>} />
              <Route path="/found" element={<ProtectedRoute><FoundUpload theme={theme} /></ProtectedRoute>} />
              <Route path="/feedback" element={<ProtectedRoute><FeedbackForm theme={theme} /></ProtectedRoute>} />
              <Route path="/items" element={<ProtectedRoute><CategorySelection theme={theme} /></ProtectedRoute>} />
              <Route path="/items/:category" element={<ProtectedRoute><ItemGallery func={showConfirm} theme={theme} /></ProtectedRoute>} />
              <Route path="/details/:id" element={<ProtectedRoute><ItemDetails func={showConfirm} theme={theme} /></ProtectedRoute>} />
              <Route path="/helpusfind" element={<ProtectedRoute><HelpUs theme={theme} /></ProtectedRoute>} />

              {/* Sign-out route */}
              <Route path="/signout" element={<SignOut />} />
            </Routes>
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
    <div className="container text-center my-5 py-5">
      <h3>Signing Out...</h3>
      <p>Please wait while we securely end your session.</p>
    </div>
  );
};

export default App;
