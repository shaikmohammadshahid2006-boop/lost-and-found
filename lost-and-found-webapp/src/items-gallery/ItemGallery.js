import React, { useEffect, useMemo, useState } from 'react';
import './items.css';
import { Alert, Box, Button, MenuItem, TextField, Typography } from '@mui/material';
import { Link, useParams } from 'react-router-dom';
import loading from './loading.gif';
import dark from './dark.jpg';
import { useAuth } from '../AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { authFetchJson } from '../utils/apiClient';
import { ITEM_CATEGORIES, resolveItemImageUrl } from '../constants/categories';
import ClaimItemDialog from '../components/ClaimItemDialog';

const ItemGallery = (props) => {
  const { getAuthHeaders } = useAuth();
  const { category } = useParams();
  const decodedCategory = category ? decodeURIComponent(category) : 'all';

  const [spinner, setSpinner] = useState(true);
  const [items, setItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMainCategory, setSelectedMainCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [claimOpen, setClaimOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setSpinner(true);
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
          setErrorMsg(error.message || 'Failed to load found items.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setSpinner(false);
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

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      const matchesRouteCategory =
        decodedCategory === 'all' || (item.subcategory || '').toLowerCase() === decodedCategory.toLowerCase();
      const matchesMainCategory = selectedMainCategory === 'all' || item.category === selectedMainCategory;
      const matchesQuery =
        !query ||
        [item.description, item.itemName, item.place, item.category, item.subcategory]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(query));
      return matchesRouteCategory && matchesMainCategory && matchesQuery;
    });

    if (sortOrder === 'oldest') {
      return [...list].reverse();
    }
    return list;
  }, [items, decodedCategory, selectedMainCategory, searchQuery, sortOrder]);

  const handleClaimClick = (itemId) => {
    setSelectedItemId(itemId);
    setClaimOpen(true);
  };

  const handleClaimed = (claimedId) => {
    setItems((prev) => prev.filter((item) => item._id !== claimedId));
    props.func(true);
  };

  const isDark = props.theme === 'dark';

  return (
    <>
      <h1 className="text-center pt-4" style={{ color: isDark ? '#f5f5f5' : '#333' }}>
        Items Gallery - {decodedCategory === 'all' ? 'All Found Items' : decodedCategory}
      </h1>

      <Box
        sx={{
          maxWidth: 960,
          mx: 'auto',
          px: 2,
          my: 3,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          justifyContent: 'center',
        }}
      >
        <TextField
          label="Search found items"
          placeholder="Keyword, place, or item name"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          sx={{ minWidth: 260, backgroundColor: isDark ? '#2a2a2a' : '#fff', borderRadius: 1 }}
          InputLabelProps={{ style: { color: isDark ? '#ccc' : undefined } }}
          InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
        />
        <TextField
          select
          label="Category"
          value={selectedMainCategory}
          onChange={(e) => setSelectedMainCategory(e.target.value)}
          size="small"
          sx={{ minWidth: 180, backgroundColor: isDark ? '#2a2a2a' : '#fff', borderRadius: 1 }}
          InputLabelProps={{ style: { color: isDark ? '#ccc' : undefined } }}
          InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
        >
          <MenuItem value="all">All Categories</MenuItem>
          {ITEM_CATEGORIES.map((cat) => (
            <MenuItem key={cat.name} value={cat.name}>
              {cat.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Sort"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          size="small"
          sx={{ minWidth: 150, backgroundColor: isDark ? '#2a2a2a' : '#fff', borderRadius: 1 }}
          InputLabelProps={{ style: { color: isDark ? '#ccc' : undefined } }}
          InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
        >
          <MenuItem value="newest">Newest first</MenuItem>
          <MenuItem value="oldest">Oldest first</MenuItem>
        </TextField>
      </Box>

      {errorMsg && (
        <Box sx={{ maxWidth: 680, mx: 'auto', px: 2, mb: 2 }}>
          <Alert severity="error">{errorMsg}</Alert>
        </Box>
      )}

      {spinner && (
        <div className="text-center my-5 pt-5" role="status" aria-label="Loading found items">
          <img src={loading} alt="Loading found items" width="40px" />
        </div>
      )}

      {!spinner && filteredItems.length === 0 && !errorMsg && (
        <Typography align="center" sx={{ my: 6, color: isDark ? '#ccc' : '#555' }}>
          No matching found items available right now.
        </Typography>
      )}

      <div className="d-flex flex-wrap justify-content-center my-3" style={{ paddingBottom: '150px' }}>
        {filteredItems.map((item) => (
          <div className="card-container" key={item._id}>
            <div className="cards-item">
              <img
                src={resolveItemImageUrl(item.itemImage, 'foundItemImages', API_BASE_URL)}
                alt={item.description || item.subcategory || 'Found item'}
                loading="lazy"
              />
              <div className="intro">
                <h2>{item.date}</h2>
                <Button
                  className="button"
                  size="small"
                  style={{
                    textTransform: 'none',
                    fontFamily: "'Poppins', sans-serif",
                    marginLeft: '15px',
                    borderRadius: '10px',
                  }}
                  variant="contained"
                  color="secondary"
                  component={Link}
                  to={`/details/${item._id}`}
                >
                  See Details
                </Button>
                <Button
                  className="button"
                  size="small"
                  style={{
                    textTransform: 'none',
                    fontFamily: "'Poppins', sans-serif",
                    marginLeft: '40px',
                    borderRadius: '10px',
                  }}
                  variant="contained"
                  color="secondary"
                  onClick={() => handleClaimClick(item._id)}
                >
                  Claim Item
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ClaimItemDialog
        open={claimOpen}
        itemId={selectedItemId}
        onClose={() => {
          setClaimOpen(false);
          setSelectedItemId('');
        }}
        onClaimed={handleClaimed}
      />
    </>
  );
};

export default ItemGallery;
