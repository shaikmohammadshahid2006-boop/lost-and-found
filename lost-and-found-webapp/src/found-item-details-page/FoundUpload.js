import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert } from '@mui/material';
import { useLocation } from 'react-router-dom';
import './found.css';
import image from './bg.jpeg';
import Switch from 'react-switch';
import dark from './darkbg.jpg';
import { useAuth } from '../AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { ITEM_CATEGORIES, OTHER_SUBCATEGORY, getSubcategoriesForCategory } from '../constants/categories';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const FoundUpload = (props) => {
  const { getAuthHeaders } = useAuth();
  const location = useLocation();
  const prefill = location.state?.prefill || {};

  const [description, setDescription] = useState(prefill.description || '');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState(prefill.category || '');
  const [subcategory, setSubcategory] = useState(prefill.subcategory || '');
  const [itemName, setItemName] = useState('');
  const [itemImage, setItemImage] = useState(null);
  const [place, setPlace] = useState(prefill.place || '');
  const [ownerName, setOwnerName] = useState('');
  const [details, setDetails] = useState('');
  const [isIdentifiable, setIsIdentifiable] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setSubcategory('');
    setItemName('');
  };

  const handleSubcategoryChange = (e) => {
    setSubcategory(e.target.value);
    if (e.target.value === OTHER_SUBCATEGORY) {
      setItemName('');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file && file.size > MAX_IMAGE_BYTES) {
      setStatusMessage({ type: 'error', text: 'Image must be 5 MB or smaller.' });
      e.target.value = '';
      setItemImage(null);
      return;
    }
    setStatusMessage({ type: '', text: '' });
    setItemImage(file);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage({ type: '', text: '' });
    setSubmitting(true);

    const formData = new FormData();
    formData.append('description', description);
    formData.append('date', date);
    formData.append('category', category);
    formData.append('subcategory', subcategory);
    formData.append('itemName', itemName);
    formData.append('place', place);
    formData.append('ownerName', ownerName);
    formData.append('details', details);
    formData.append('isIdentifiable', isIdentifiable);
    if (itemImage) {
      formData.append('itemImage', itemImage);
    }

    try {
      const authHeaders = await getAuthHeaders();
      await axios.post(`${API_BASE_URL}/api/submitFoundItem`, formData, {
        headers: {
          ...authHeaders,
          'Content-Type': 'multipart/form-data',
        },
      });

      setDescription('');
      setDate('');
      setCategory('');
      setSubcategory('');
      setItemName('');
      setItemImage(null);
      setPlace('');
      setOwnerName('');
      setDetails('');
      setIsIdentifiable(false);
      setStatusMessage({ type: 'success', text: 'Found item reported successfully and added to the gallery.' });
    } catch (error) {
      const msg = error.response?.data?.error || error.message || 'Unable to submit found item.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    document.body.style.background = `url(${props.theme === 'dark' ? dark : image})`;
    document.body.style.backgroundSize = 'cover';
    return () => {
      document.body.style.background = null;
    };
  }, [props.theme]);

  const isDark = props.theme === 'dark';
  const fieldStyle = {
    backgroundColor: isDark ? 'rgb(74 72 72)' : '',
    color: isDark ? '#f5f5f5' : '',
  };
  const labelStyle = { color: isDark ? '#f5f5f5' : '' };
  const subcategories = getSubcategoriesForCategory(category);

  return (
    <>
      <h1 style={{ color: isDark ? '#f5f5f5' : '' }}>Found Item Details</h1>

      <form
        style={{ backgroundColor: isDark ? 'rgb(74 72 72)' : '', marginBottom: '150px' }}
        onSubmit={handleFormSubmit}
      >
        {statusMessage.text && (
          <div style={{ marginBottom: '1rem' }} role="status" aria-live="polite">
            <Alert severity={statusMessage.type}>{statusMessage.text}</Alert>
          </div>
        )}

        <div className="col-5">
          <label style={labelStyle} htmlFor="found-description">
            Description
            <input
              type="text"
              id="found-description"
              value={description}
              style={fieldStyle}
              placeholder="Enter description of the item"
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="col-4">
          <label style={labelStyle} htmlFor="found-date">
            Date Found
            <input
              type="date"
              id="found-date"
              value={date}
              style={fieldStyle}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="col-3">
          <label style={labelStyle} htmlFor="found-place">
            Place You Found the Item
            <input
              type="text"
              id="found-place"
              placeholder="Enter the place you found the item"
              style={{ marginTop: '22px', paddingBottom: '15px', ...fieldStyle }}
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="col-3">
          <label style={labelStyle} htmlFor="found-category">
            Category
            <select
              className="pb-1 pt-2"
              id="found-category"
              value={category}
              style={fieldStyle}
              onChange={handleCategoryChange}
              required
            >
              <option value="">Select category</option>
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {category && (
          <div className="col-3">
            <label style={labelStyle} htmlFor="found-subcategory">
              Subcategory
              <select
                id="found-subcategory"
                value={subcategory}
                className="pb-1 pt-2"
                style={fieldStyle}
                onChange={handleSubcategoryChange}
                required
              >
                <option value="">Select subcategory</option>
                {subcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {subcategory === OTHER_SUBCATEGORY && (
          <div className="col-3">
            <label style={labelStyle} htmlFor="found-itemName">
              Name of Item
              <input
                type="text"
                id="found-itemName"
                style={{ marginTop: '22px', paddingBottom: '15px', ...fieldStyle }}
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                required
              />
            </label>
          </div>
        )}

        <div className="col-3">
          <label style={labelStyle} htmlFor="found-itemImage">
            Image (max 5 MB)
            <div>
              <input
                className="select pt-1"
                type="file"
                id="found-itemImage"
                accept="image/jpeg,image/png,image/webp,image/gif"
                style={fieldStyle}
                onChange={handleImageChange}
                required
              />
            </div>
          </label>
        </div>

        <div className="col-4">
          <label style={labelStyle} htmlFor="itemIdentifiableSwitch">
            Item is Identifiable?
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px', paddingTop: '10px' }}>
              <Switch
                onChange={(checked) => setIsIdentifiable(checked)}
                checked={isIdentifiable}
                className="react-switch"
                id="itemIdentifiableSwitch"
                aria-label="Item is identifiable"
              />
            </div>
          </label>
        </div>

        {isIdentifiable && (
          <>
            <div className="col-3">
              <label style={labelStyle} htmlFor="found-ownerName">
                Owner Name
                <input
                  type="text"
                  id="found-ownerName"
                  value={ownerName}
                  placeholder="Enter owner name"
                  style={{ marginTop: '22px', paddingBottom: '15px', ...fieldStyle }}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="col-3">
              <label style={labelStyle} htmlFor="found-anydetails">
                Any Other Details
                <input
                  type="text"
                  id="found-anydetails"
                  placeholder="Enter any other details"
                  style={{ marginTop: '22px', paddingBottom: '15px', ...fieldStyle }}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                />
              </label>
            </div>
          </>
        )}

        <div className="col-submit">
          <button type="submit" className="submitbtn" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </>
  );
};

export default FoundUpload;
