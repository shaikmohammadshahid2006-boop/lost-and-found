import React, { useEffect, useRef, useMemo, useState } from 'react';
import './home.css';
import image from './home1.png';
import { Button, Stack } from '@mui/material';
import { useAuth } from '../AuthContext';
import { NavLink, useNavigate } from 'react-router-dom';

const HomePage = (props) => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const [text, setText] = useState('Discover the Lost');
  const taglineArr = useMemo(() => ['Discover the Lost', 'Connect the Found'], []);
  const iRef = useRef(0);

  useEffect(() => {
    document.body.style.background = props.theme === 'dark' ? '#333' : '#f5f5f5';
    const intervalId = setInterval(() => {
      setText(taglineArr[iRef.current]);
      iRef.current = (iRef.current + 1) % taglineArr.length;
    }, 1400);

    return () => {
      document.body.style.background = null;
      clearInterval(intervalId);
    };
  }, [taglineArr, props.theme]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div style={{ minHeight: '85vh', paddingBottom: '4rem' }}>
      <div className="container-fluid">
        <div className="row align-items-center" style={{ color: props.theme === 'dark' ? '#f5f5f5' : '#333' }}>
          <div className="col-md-5 ps-5">
            <h1 className="display-3 pt-5 mt-4 ps-4">
              <span style={{ color: '#9C27B0' }}>hi, </span>Welcome!
            </h1>
            <p
              className="ps-4 respo changing-text"
              style={{ fontSize: '1.7rem', fontWeight: 'bold' }}
              aria-live="polite"
            >
              {text}
            </p>
            <p className="ps-4 mt-3" style={{ fontSize: '1rem' }}>
              Report lost belongings, post found items, search by category or keyword, and claim verified matches.
            </p>
            <Stack direction="row" flexWrap="wrap" gap={1.5} className="ps-4 mt-4">
              <NavLink to="/lost" style={{ textDecoration: 'none' }}>
                <Button variant="contained" color="secondary" sx={{ textTransform: 'none', borderRadius: '20px' }}>
                  Report Lost Item
                </Button>
              </NavLink>
              <NavLink to="/found" style={{ textDecoration: 'none' }}>
                <Button variant="contained" color="secondary" sx={{ textTransform: 'none', borderRadius: '20px' }}>
                  Report Found Item
                </Button>
              </NavLink>
              <NavLink to="/items/all" style={{ textDecoration: 'none' }}>
                <Button variant="outlined" color="secondary" sx={{ textTransform: 'none', borderRadius: '20px' }}>
                  Browse Found Items
                </Button>
              </NavLink>
              <NavLink to="/my-activity" style={{ textDecoration: 'none' }}>
                <Button variant="outlined" color="secondary" sx={{ textTransform: 'none', borderRadius: '20px' }}>
                  My Activity &amp; Matches
                </Button>
              </NavLink>
              <Button
                onClick={handleSignOut}
                variant="text"
                color="secondary"
                sx={{ textTransform: 'none', borderRadius: '20px' }}
              >
                Sign Out
              </Button>
            </Stack>
          </div>
          <div className="col-md-7 pt-5 d-flex flex-column align-items-center">
            <img
              className="img-fluid"
              style={{ width: '75%' }}
              src={image}
              alt="People reuniting with lost and found items"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
