import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './details.css';
import { Alert, Box, Button, CircularProgress } from '@mui/material';
import dark from './dark.jpg';
import { useAuth } from '../AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { authFetchJson } from '../utils/apiClient';
import { resolveItemImageUrl } from '../constants/categories';
import ClaimItemDialog from '../components/ClaimItemDialog';

const ItemDetails = (props) => {
  const { getAuthHeaders } = useAuth();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [items, setItems] = useState([]);
  const [claimOpen, setClaimOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setErrorMsg('');
      try {
        const json = await authFetchJson('/getAllItems', getAuthHeaders, {
          method: 'POST',
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setItems(Array.isArray(json) ? json : []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMsg(error.message || 'Failed to load item details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => controller.abort();
  }, [getAuthHeaders]);

  useEffect(() => {
    if (props.theme === 'dark') {
      document.body.style.background = `url(${dark})`;
      document.body.style.backgroundSize = 'cover';
    }
    return () => {
      document.body.style.background = null;
    };
  }, [props.theme]);

  const item = items.find((entry) => entry._id === id);
  const isDark = props.theme === 'dark';

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }} role="status" aria-label="Loading item details">
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  if (errorMsg || !item) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', px: 2, py: 6 }}>
        <Alert severity={errorMsg ? 'error' : 'info'}>
          {errorMsg || 'This item could not be found or has already been claimed.'}
        </Alert>
      </Box>
    );
  }

  return (
    <>
      <div className="card-wrapper" style={{ marginBottom: '150px' }}>
        <div className="cards">
          <div className="image">
            <img
              src={resolveItemImageUrl(item.itemImage, 'foundItemImages', API_BASE_URL)}
              alt={item.description || item.subcategory || 'Found item photo'}
            />
          </div>
          <div className="content">
            <h1
              className={`title ${isDark ? 'dark-mode' : ''}`}
              style={{ color: isDark ? '#f5f5f5' : '' }}
            >
              {item.subcategory}
            </h1>

            <div className="detail" style={{ color: isDark ? '#f5f5f5' : '' }}>
              <h2 style={{ color: isDark ? '#f5f5f5' : '' }}>Description:</h2>
              <p>{item.description}</p>

              <ul>
                <li style={{ paddingBottom: '1rem', paddingTop: '1rem' }}>
                  <i className="fa-solid fa-location-dot" style={{ color: 'red', fontSize: '30px', paddingRight: '1rem' }} aria-hidden="true" />
                  Place: <span style={{ color: isDark ? '#f5f5f5' : 'black' }}>{item.place}</span>
                </li>
                <li style={{ paddingBottom: '1rem' }}>
                  <i className="fa-solid fa-calendar-days" style={{ color: 'red', fontSize: '30px', paddingRight: '1rem' }} aria-hidden="true" />
                  Date: <span style={{ color: isDark ? '#f5f5f5' : 'black' }}>{item.date}</span>
                </li>
              </ul>
            </div>

            <div className="info">
              <Button
                className="bt"
                style={{ textTransform: 'none', fontFamily: "'Poppins', sans-serif", borderRadius: '10px' }}
                variant="contained"
                color="secondary"
                onClick={() => setClaimOpen(true)}
              >
                Claim Item
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ClaimItemDialog
        open={claimOpen}
        itemId={item._id}
        onClose={() => setClaimOpen(false)}
        onClaimed={() => props.func(true)}
      />
    </>
  );
};

export default ItemDetails;
