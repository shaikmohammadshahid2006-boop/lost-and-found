import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Alert } from '@mui/material';
import './lost.css';
import image from './bg.jpeg';
import dark from './darkbg.jpg';
import { useAuth } from '../AuthContext';
import { API_BASE_URL } from '../apiConfig';
import { ITEM_CATEGORIES, OTHER_SUBCATEGORY, getSubcategoriesForCategory } from '../constants/categories';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const LostUpload = (props) => {
  const { getAuthHeaders, user } = useAuth();
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState(user?.user_metadata?.full_name || '');
  const [sapId, setSapId] = useState('');
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemImage, setItemImage] = useState(null);
  const [place, setPlace] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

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
    formData.append('phone', phone);
    formData.append('name', name);
    formData.append('sapId', sapId);
    formData.append('category', category);
    formData.append('subcategory', subcategory);
    formData.append('itemName', itemName);
    if (itemImage) {
      formData.append('itemImage', itemImage);
    }
    formData.append('place', place);

    try {
      const authHeaders = await getAuthHeaders();
      await axios.post(`${API_BASE_URL}/api/submitLostItem`, formData, {
        headers: {
          ...authHeaders,
          'Content-Type': 'multipart/form-data',
        },
      });

      setDescription('');
      setDate('');
      setPhone('');
      setSapId('');
      setCategory('');
      setSubcategory('');
      setItemName('');
      setItemImage(null);
      setPlace('');
      setStatusMessage({
        type: 'success',
        text: 'Lost item report submitted! Check My Activity for automatic matches.',
      });
    } catch (error) {
      const msg = error.response?.data?.error || error.message || 'Unable to submit lost item.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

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
      <h1 style={{ color: isDark ? '#f5f5f5' : '#333' }}>Lost Item Details</h1>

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
          <label style={labelStyle} htmlFor="lost-description">
            Description
            <input
              style={fieldStyle}
              type="text"
              id="lost-description"
              value={description}
              placeholder="Enter description of the item"
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="col-4">
          <label style={labelStyle} htmlFor="lost-date">
            Date Lost
            <input
              style={fieldStyle}
              type="date"
              id="lost-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="col-3">
          <label style={labelStyle} htmlFor="lost-phone">
            Phone No.
            <input
              style={fieldStyle}
              type="tel"
              id="lost-phone"
              value={phone}
              placeholder="Enter your phone number"
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="col-3">
          <label style={labelStyle} htmlFor="lost-name">
            Your Name
            <input
              style={fieldStyle}
              type="text"
              id="lost-name"
              value={name}
              placeholder="Enter your name"
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="col-3">
          <label style={labelStyle} htmlFor="lost-refId">
            Reference / ID Number (Optional)
            <input
              style={fieldStyle}
              type="text"
              id="lost-refId"
              value={sapId}
              placeholder="Optional reference or ID number"
              onChange={(e) => setSapId(e.target.value)}
            />
          </label>
        </div>

        <div className="col-3">
          <label style={labelStyle} htmlFor="lost-category">
            Category
            <select
              style={fieldStyle}
              className="pb-1 pt-2"
              id="lost-category"
              value={category}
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
            <label style={labelStyle} htmlFor="lost-subcategory">
              Subcategory
              <select
                style={fieldStyle}
                id="lost-subcategory"
                className="pb-1 pt-2"
                value={subcategory}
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
            <label style={labelStyle} htmlFor="lost-itemName">
              Name of Item
              <input
                type="text"
                id="lost-itemName"
                style={{ marginTop: '22px', paddingBottom: '15px', ...fieldStyle }}
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                required
              />
            </label>
          </div>
        )}

        <div className="col-3">
          <label style={labelStyle} htmlFor="lost-itemImage">
            Image (Optional, max 5 MB)
            <div>
              <input
                style={fieldStyle}
                className="select pt-1"
                type="file"
                id="lost-itemImage"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
              />
            </div>
          </label>
        </div>

        <div className="col-3">
          <label style={labelStyle} htmlFor="lost-place">
            Place You Lost the Item
            <input
              type="text"
              id="lost-place"
              placeholder="Enter the place you lost the item"
              style={{ marginTop: '22px', paddingBottom: '15px', ...fieldStyle }}
              value={place}
              onChange={(e) => setPlace(e.target.value)}
            />
          </label>
        </div>

        <div className="col-submit">
          <button type="submit" className="submitbtn" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </>
  );
};

export default LostUpload;
