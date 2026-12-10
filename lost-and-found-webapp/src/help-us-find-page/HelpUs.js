import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, CardMedia, MenuItem, TextField, Typography } from '@mui/material';
import './helpUs.css';
import noImage from './no-image.png';
import loading from './loading.gif';
import { Link } from 'react-router-dom';
import dark from './dark.jpg';
import { useAuth } from '../AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { authFetchJson } from '../utils/apiClient';
import { ITEM_CATEGORIES, resolveItemImageUrl } from '../constants/categories';

const HelpUs = (props) => {
  const { getAuthHeaders } = useAuth();
  const [lostItems, setItems] = useState([]);
  const [spinner, setSpinner] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      setSpinner(true);
      setErrorMsg('');
      try {
        const json = await authFetchJson('/getLostItems', getAuthHeaders, {
          method: 'POST',
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setItems(Array.isArray(json) ? json : []);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorMsg(error.message || 'Unable to load lost items.');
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
      document.body.style.backgroundImage = `url(${dark})`;
      document.body.style.backgroundSize = 'contain';
    } else {
      document.body.style.backgroundImage = 'linear-gradient(to right top, rgb(101 173 191), rgb(237 242 243))';
    }
    return () => {
      document.body.style.backgroundImage = null;
    };
  }, [props.theme]);

  const filteredLostItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return lostItems.filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesQuery =
        !query ||
        [item.description, item.subcategory, item.itemName, item.place]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(query));
      return matchesCat && matchesQuery;
    });
  }, [lostItems, searchQuery, selectedCategory]);

  const isDark = props.theme === 'dark';

  return (
    <div>
      <Typography
        variant="h4"
        component="h1"
        className={`gradient-text ${isDark ? 'dark-mode' : ''}`}
        style={{ textTransform: 'none' }}
        align="center"
      >
        <span style={{ fontWeight: '600' }}>Help Us</span> Find
      </Typography>

      <Box
        sx={{
          maxWidth: 720,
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
          label="Search lost reports"
          placeholder="Keyword, place, or item"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="small"
          sx={{ minWidth: 250, backgroundColor: isDark ? '#2a2a2a' : '#fff', borderRadius: 1 }}
          InputLabelProps={{ style: { color: isDark ? '#ccc' : undefined } }}
          InputProps={{ style: { color: isDark ? '#f5f5f5' : undefined } }}
        />
        <TextField
          select
          label="Category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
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
      </Box>

      {errorMsg && (
        <Box sx={{ maxWidth: 680, mx: 'auto', px: 2, mb: 2 }}>
          <Alert severity="error">{errorMsg}</Alert>
        </Box>
      )}

      {spinner ? (
        <div className="text-center my-5 pt-5" role="status" aria-label="Loading lost items">
          <img src={loading} alt="Loading lost items" width="40px" />
        </div>
      ) : filteredLostItems.length > 0 ? (
        <div className="cards-container">
          {filteredLostItems.map((item) => (
            <Card
              key={item._id || item.id}
              className="card"
              style={{
                backgroundColor: isDark ? 'rgb(74 72 72)' : 'whitesmoke',
                color: isDark ? '#f5f5f5' : '#333',
              }}
            >
              <CardMedia
                component="img"
                height="150"
                loading="lazy"
                image={resolveItemImageUrl(item.itemImage, 'lostItemImages', API_BASE_URL, noImage)}
                alt={item.description || item.subcategory || 'Lost item'}
              />

              <CardContent>
                <Typography variant="h6">{item.subcategory || item.category}</Typography>
                <Typography variant="body2" style={{ color: isDark ? '#f5f5f5' : '#333' }}>
                  {item.description}
                </Typography>
                {item.place && (
                  <Typography variant="caption" display="block" sx={{ mt: 0.5, opacity: 0.85 }}>
                    Last seen: {item.place}
                  </Typography>
                )}
                <Button
                  size="small"
                  style={{ fontFamily: "'Poppins', sans-serif", marginTop: '10px', borderRadius: '20px' }}
                  variant="contained"
                  color="secondary"
                  component={Link}
                  to="/found"
                  state={{
                    prefill: {
                      category: item.category,
                      subcategory: item.subcategory,
                      description: item.description,
                      place: item.place,
                    },
                  }}
                >
                  Report as Found
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center my-5 pt-5">
          <h2>No lost items match your search.</h2>
        </div>
      )}
    </div>
  );
};

export default HelpUs;
