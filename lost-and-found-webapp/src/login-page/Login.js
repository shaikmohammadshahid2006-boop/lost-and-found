import React, { useEffect, useState } from 'react';
import './Login.css';
import logo from './lostfound1.jpg';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../AuthContext';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function Login({ theme, initialMode = 'signin' }) {
  const navigate = useNavigate();
  const { user, passwordRecovery, setPasswordRecovery } = useAuth();

  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'forgot' | 'reset'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState('');

  useEffect(() => {
    if (passwordRecovery || initialMode === 'reset') {
      setMode('reset');
    }
  }, [passwordRecovery, initialMode]);

  useEffect(() => {
    if (user && mode !== 'reset' && !passwordRecovery) {
      navigate('/home', { replace: true });
    }
  }, [user, mode, passwordRecovery, navigate]);

  const resetMessages = () => {
    setErrorMsg('');
    setInfoMsg('');
    setNeedsVerificationEmail('');
  };

  const handleTabChange = (_event, nextMode) => {
    resetMessages();
    setPassword('');
    setConfirmPassword('');
    setMode(nextMode);
  };

  const validateStrongPassword = (value) => {
    if (!PASSWORD_REGEX.test(value)) {
      return 'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
    }
    return '';
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          setNeedsVerificationEmail(trimmedEmail);
          setErrorMsg('Your email is not verified yet. Please check your inbox or resend the verification email.');
        } else {
          setErrorMsg(error.message);
        }
        return;
      }

      if (data.session) {
        navigate('/home', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    resetMessages();

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!trimmedEmail) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const pwError = validateStrongPassword(password);
    if (pwError) {
      setErrorMsg(pwError);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: { full_name: trimmedName },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        navigate('/home', { replace: true });
      } else {
        setInfoMsg(
          `Account created for ${trimmedEmail}. Please check your email and click the verification link before signing in.`
        );
        setPassword('');
        setConfirmPassword('');
        setMode('signin');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to create account right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!needsVerificationEmail) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: needsVerificationEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg(`Verification email resent to ${needsVerificationEmail}.`);
        setNeedsVerificationEmail('');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to resend verification email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        setErrorMsg(error.message);
      } else {
        setInfoMsg('Password reset instructions have been sent to your email.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    resetMessages();

    const pwError = validateStrongPassword(password);
    if (pwError) {
      setErrorMsg(pwError);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setPasswordRecovery(false);
      setPassword('');
      setConfirmPassword('');
      setInfoMsg('Password updated successfully.');
      navigate('/home', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update password.');
    } finally {
      setSubmitting(false);
    }
  };

  const isDark = theme === 'dark';

  return (
    <div className={`bdy ${isDark ? 'dark-mode' : ''}`}>
      <div className="row align-items-center auth-row">
        <div
          className="banner-ad col-md-6"
          style={{ color: isDark ? '#f5f5f5' : '#333' }}
        >
          <h2 className="title">
            <span style={{ color: '#9C27B0' }}>Lost</span> &nbsp;&amp;&nbsp;{' '}
            <span className="found">Found</span>
          </h2>
          <Typography
            variant="subtitle1"
            align="center"
            sx={{ mb: 2, color: isDark ? '#ccc' : '#555' }}
          >
            Public Community Lost &amp; Found Portal
          </Typography>

          <Paper
            elevation={4}
            className={`auth-card ${isDark ? 'dark-mode' : ''}`}
            sx={{
              p: 3,
              borderRadius: 3,
              maxWidth: 420,
              mx: 'auto',
              backgroundColor: isDark ? '#242424' : '#ffffff',
              color: isDark ? '#f5f5f5' : '#333',
            }}
          >
            {mode !== 'reset' && mode !== 'forgot' && (
              <Tabs
                value={mode}
                onChange={handleTabChange}
                variant="fullWidth"
                textColor="secondary"
                indicatorColor="secondary"
                sx={{ mb: 2 }}
              >
                <Tab label="Sign In" value="signin" />
                <Tab label="Create Account" value="signup" />
              </Tabs>
            )}

            {mode === 'forgot' && (
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Reset Password
              </Typography>
            )}

            {mode === 'reset' && (
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Set New Password
              </Typography>
            )}

            {errorMsg && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {errorMsg}
                {needsVerificationEmail && (
                  <Box sx={{ mt: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      onClick={handleResendVerification}
                      disabled={submitting}
                    >
                      Resend verification email
                    </Button>
                  </Box>
                )}
              </Alert>
            )}

            {infoMsg && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {infoMsg}
              </Alert>
            )}

            {mode === 'signin' && (
              <Box component="form" onSubmit={handleSignIn}>
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  margin="dense"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
                />
                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  margin="dense"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{
                    style: { color: isDark ? '#f5f5f5' : undefined },
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          sx={{ color: isDark ? '#bbb' : undefined }}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
                  <Button
                    size="small"
                    color="secondary"
                    onClick={() => {
                      resetMessages();
                      setMode('forgot');
                    }}
                    sx={{ textTransform: 'none' }}
                  >
                    Forgot password?
                  </Button>
                </Box>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  color="secondary"
                  disabled={submitting}
                  sx={{ mt: 2, py: 1.2, borderRadius: 2, textTransform: 'none', fontSize: '1rem' }}
                >
                  {submitting ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
                </Button>
              </Box>
            )}

            {mode === 'signup' && (
              <Box component="form" onSubmit={handleSignUp}>
                <TextField
                  label="Full Name"
                  fullWidth
                  required
                  margin="dense"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
                />
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  margin="dense"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
                />
                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  margin="dense"
                  helperText="Min 8 chars with uppercase, lowercase, and a number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  FormHelperTextProps={{ style: { color: isDark ? '#aaa' : undefined } }}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{
                    style: { color: isDark ? '#f5f5f5' : undefined },
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          sx={{ color: isDark ? '#bbb' : undefined }}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  margin="dense"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  color="secondary"
                  disabled={submitting}
                  sx={{ mt: 2, py: 1.2, borderRadius: 2, textTransform: 'none', fontSize: '1rem' }}
                >
                  {submitting ? <CircularProgress size={22} color="inherit" /> : 'Create Verified Account'}
                </Button>
              </Box>
            )}

            {mode === 'forgot' && (
              <Box component="form" onSubmit={handleForgotPassword}>
                <Typography variant="body2" sx={{ mb: 1.5, color: isDark ? '#ccc' : '#555' }}>
                  Enter your account email and we will send a secure password reset link.
                </Typography>
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  margin="dense"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  color="secondary"
                  disabled={submitting}
                  sx={{ mt: 2, py: 1.2, borderRadius: 2, textTransform: 'none' }}
                >
                  {submitting ? <CircularProgress size={22} color="inherit" /> : 'Send Reset Link'}
                </Button>
                <Button
                  fullWidth
                  color="secondary"
                  onClick={() => {
                    resetMessages();
                    setMode('signin');
                  }}
                  sx={{ mt: 1, textTransform: 'none' }}
                >
                  Back to Sign In
                </Button>
              </Box>
            )}

            {mode === 'reset' && (
              <Box component="form" onSubmit={handleUpdatePassword}>
                <TextField
                  label="New Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  margin="dense"
                  helperText="Min 8 chars with uppercase, lowercase, and a number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  FormHelperTextProps={{ style: { color: isDark ? '#aaa' : undefined } }}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{
                    style: { color: isDark ? '#f5f5f5' : undefined },
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          sx={{ color: isDark ? '#bbb' : undefined }}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="Confirm New Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  margin="dense"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  InputLabelProps={{ style: { color: isDark ? '#bbb' : undefined } }}
                  InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  color="secondary"
                  disabled={submitting}
                  sx={{ mt: 2, py: 1.2, borderRadius: 2, textTransform: 'none' }}
                >
                  {submitting ? <CircularProgress size={22} color="inherit" /> : 'Update Password'}
                </Button>
              </Box>
            )}
          </Paper>
        </div>

        <div className="banner col-md-6">
          <img src={logo} alt="Lost and Found" className="logo" />
        </div>
      </div>
    </div>
  );
}
