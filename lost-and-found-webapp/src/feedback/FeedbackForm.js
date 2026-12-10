import React, { useState } from 'react';
import './feedback.css';
import { Alert, Button, TextField } from '@mui/material';
import { styled } from '@mui/material/styles';
import { useAuth } from '../AuthContext';
import { authFetchJson } from '../utils/apiClient';

const CssTextField = styled(TextField)({
  '& .MuiOutlinedInput-root': {
    '& fieldset': { borderColor: 'grey' },
    '&:hover fieldset': { borderColor: 'grey' },
    '&.Mui-focused fieldset': { borderColor: 'purple' },
  },
});

const FeedbackForm = (props) => {
  const { getAuthHeaders, user } = useAuth();
  const [details, setDetails] = useState({ email: user?.email || '', feedback: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const onChange = (e) => {
    setDetails({ ...details, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });
    setSubmitting(true);

    try {
      await authFetchJson('/feedback', getAuthHeaders, {
        method: 'POST',
        body: JSON.stringify({ email: details.email, feedback: details.feedback }),
      });
      setDetails({ email: user?.email || '', feedback: '' });
      setStatusMessage({ type: 'success', text: 'Thank you! Your feedback has been submitted.' });
    } catch (error) {
      setStatusMessage({ type: 'error', text: error.message || 'Unable to submit feedback.' });
    } finally {
      setSubmitting(false);
    }
  };

  const isDark = props.theme === 'dark';
  const FieldComponent = isDark ? CssTextField : TextField;

  return (
    <>
      <div className={`body ${isDark ? 'dark-mode' : ''}`} />
      <div className="addnotes" style={{ paddingTop: '50px', margin: 'auto' }}>
        <div
          className="right ps-5 pe-5 pt-4 mb-5"
          style={{
            backgroundColor: isDark ? '#333' : '',
            color: isDark ? '#f5f5f5' : '#333',
          }}
        >
          <div className="d-flex justify-content-center mb-2">
            <h1 style={{ fontWeight: 'bold', fontFamily: '"Mons", sans-serif', fontSize: '1.75rem' }}>
              Feedback Form
            </h1>
          </div>
          <p className="mb-4 text-center">
            Thank you for taking your time to provide feedback. We appreciate hearing from you and will review your comments carefully.
          </p>

          {statusMessage.text && (
            <div className="mb-3" role="status" aria-live="polite">
              <Alert severity={statusMessage.type}>{statusMessage.text}</Alert>
            </div>
          )}

          <form className={`feedback-form ${isDark ? 'dark-mode' : ''}`} onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="email" className="container d-block" style={{ marginBottom: '6px' }}>
                Email
              </label>
              <FieldComponent
                variant="outlined"
                color="secondary"
                type="email"
                onChange={onChange}
                value={details.email}
                placeholder="Email"
                id="email"
                name="email"
                required
                InputProps={{ style: { borderRadius: '10px', color: isDark ? '#f5f5f5' : '#333' } }}
              />
            </div>

            <fieldset className="mt-4" style={{ border: 'none', padding: 0 }}>
              <legend className="container" style={{ marginBottom: '-1px', fontSize: '1rem', fontWeight: 500 }}>
                How would you rate us?
              </legend>
              <div className="container-star">
                <div className="star-widget">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <React.Fragment key={rating}>
                      <input type="radio" name="rate" id={`rate-${rating}`} aria-label={`${rating} stars`} />
                      <label htmlFor={`rate-${rating}`} className="fas fa-star" />
                    </React.Fragment>
                  ))}
                  <header />
                </div>
              </div>
            </fieldset>

            <div className="my-3">
              <label htmlFor="feedback" className="container d-block" style={{ marginBottom: '6px' }}>
                Please share your feedback
              </label>
              <FieldComponent
                type="text"
                placeholder="Share your experience or suggestions"
                multiline
                rows={5}
                onChange={onChange}
                value={details.feedback}
                id="feedback"
                name="feedback"
                color="secondary"
                variant="outlined"
                required
                InputProps={{ style: { borderRadius: '20px', color: isDark ? '#f5f5f5' : '#333' } }}
              />
            </div>

            <Button
              type="submit"
              variant="contained"
              color="success"
              disabled={submitting}
              className="my-3 mb-4"
              style={{ textTransform: 'none', borderRadius: '15px', fontFamily: "'Poppins', sans-serif", fontSize: '1rem' }}
            >
              {submitting ? 'Submitting...' : 'Submit'}
            </Button>
          </form>
        </div>
      </div>
    </>
  );
};

export default FeedbackForm;
