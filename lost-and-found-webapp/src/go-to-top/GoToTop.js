import React, { useEffect, useState } from 'react';
import { FaArrowUp } from 'react-icons/fa';
import './goToTop.css';

const GoToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  const goToBtn = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const listenToScroll = () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      setIsVisible(winScroll > 250);
    };

    window.addEventListener('scroll', listenToScroll, { passive: true });
    return () => window.removeEventListener('scroll', listenToScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <button
      type="button"
      className="top-btn"
      onClick={goToBtn}
      aria-label="Scroll back to top"
      style={{ border: 'none' }}
    >
      <FaArrowUp className="top-btn-icon" aria-hidden="true" />
    </button>
  );
};

export default GoToTop;
