import React, { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useAuth } from '../AuthContext';
import { authFetchJson } from '../utils/apiClient';

const ClaimItemDialog = ({ open, itemId, onClose, onClaimed }) => {
  const { user, getAuthHeaders } = useAuth();
  const [details, setDetails] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [sapId, setSapId] = useState('');
  const [branch, setBranch] = useState('');
  const [year, setYear] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (open && user) {
      setEmail((prev) => prev || user.email || '');
      setName((prev) => prev || user.user_metadata?.full_name || '');
    }
  }, [open, user]);

  const handleClose = () => {
    if (submitting) return;
    setErrorMsg('');
    setDetails('');
    setSapId('');
    setBranch('');
    setYear('');
    setContactNumber('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!details.trim() || !name.trim() || !email.trim() || !sapId.trim() || !contactNumber.trim()) {
      setErrorMsg('Please fill in all required claim fields.');
      return;
    }

    setSubmitting(true);
    try {
      await authFetchJson(`/claimItem/${itemId}`, getAuthHeaders, {
        method: 'POST',
        body: JSON.stringify({
          details: details.trim(),
          name: name.trim(),
          email: email.trim(),
          sapId: sapId.trim(),
          branch: branch.trim(),
          year: year.trim(),
          contactNumber: contactNumber.trim(),
        }),
      });
      handleClose();
      onClaimed(itemId);
    } catch (error) {
      setErrorMsg(error.message || 'Failed to claim item.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} aria-labelledby="claim-dialog-title" maxWidth="sm" fullWidth>
      <DialogTitle id="claim-dialog-title">Claim Found Item</DialogTitle>
      <form onSubmit={handleSubmit} noValidate>
        <DialogContent>
          {errorMsg && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMsg}
            </Alert>
          )}
          <TextField
            label="Proof / Identifying Details"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            multiline
            rows={3}
            required
            fullWidth
            margin="normal"
            placeholder="Describe unique marks, contents, or serial details to verify ownership"
          />
          <TextField
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="ID / Reference Number"
            value={sapId}
            onChange={(e) => setSapId(e.target.value)}
            required
            fullWidth
            margin="normal"
          />
          <TextField
            label="City / Organization (Optional)"
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Additional Note (Optional)"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            fullWidth
            margin="normal"
          />
          <TextField
            label="Contact Number"
            type="tel"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            required
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={submitting} sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="secondary" disabled={submitting} sx={{ textTransform: 'none' }}>
            {submitting ? <CircularProgress size={20} color="inherit" /> : 'Submit Claim'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ClaimItemDialog;
