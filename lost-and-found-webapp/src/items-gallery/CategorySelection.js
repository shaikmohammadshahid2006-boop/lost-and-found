import React, { useState, useEffect } from 'react';
import { Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import './category.css';
import image from './bg.jpg';
import dark from './dark.jpg';
import books from './main-category/books.jpg';
import devices from './main-category/devices.jpg';
import cards from './main-category/cards.jpg';
import others from './main-category/others.jpg';

const CATEGORIES = [
  { name: 'Cards', image: cards, subcategories: ['College ID Card', 'ATM Card', "Driver's License", 'Aadhar Card', 'Any other item'] },
  { name: 'Books', image: books, subcategories: ['Notebook', 'Book', 'Novel', 'Any other item'] },
  { name: 'Electronic Devices', image: devices, subcategories: ['Mobile Phone', 'Laptop', 'Smart Watch', 'Charger', 'Any other item'] },
  { name: 'Others', image: others, subcategories: ['Bottle', 'Wallet', 'Bag', 'Any other item'] },
];

const CategorySelection = (props) => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(null);

  const handleSubcategorySelect = (subcategory) => {
    navigate(`/items/${encodeURIComponent(subcategory)}`);
  };

  useEffect(() => {
    document.body.style.background = `url(${props.theme === 'dark' ? dark : image})`;
    document.body.style.backgroundSize = 'cover';
    return () => {
      document.body.style.background = null;
    };
  }, [props.theme]);

  return (
    <div style={{ marginBottom: '150px' }}>
      <h1 className="text-center pt-5" style={{ color: props.theme === 'dark' ? '#f5f5f5' : '#333' }}>
        Select A Category
      </h1>
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
        <Button
          variant="contained"
          color="secondary"
          onClick={() => navigate('/items/all')}
          sx={{ textTransform: 'none', borderRadius: '20px' }}
        >
          Browse &amp; Search All Found Items
        </Button>
      </Box>

      <div className="category-blocks">
        {CATEGORIES.map((category) => {
          const isExpanded = activeCategory === category.name;
          return (
            <div
              key={category.name}
              className="category-block"
              tabIndex={0}
              role="region"
              aria-label={`${category.name} category`}
              onMouseEnter={() => setActiveCategory(category.name)}
              onMouseLeave={() => setActiveCategory(null)}
              onFocus={() => setActiveCategory(category.name)}
              onClick={() => setActiveCategory((prev) => (prev === category.name ? null : category.name))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveCategory((prev) => (prev === category.name ? null : category.name));
                }
              }}
              style={{ backgroundImage: `url(${category.image})`, backgroundSize: 'cover' }}
            >
              <div className="category-overlay">
                {isExpanded ? (
                  <div className="subcategory-buttons">
                    {category.subcategories.map((subcategory) => (
                      <Button
                        key={subcategory}
                        variant="contained"
                        color="secondary"
                        style={{ textTransform: 'none', fontFamily: "'Poppins', sans-serif", borderRadius: '10px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSubcategorySelect(subcategory);
                        }}
                      >
                        {subcategory}
                      </Button>
                    ))}
                  </div>
                ) : (
                  category.name
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CategorySelection;
