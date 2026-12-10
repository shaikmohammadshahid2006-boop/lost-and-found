import React from 'react';
import { Link } from 'react-router-dom';
import './AboutUs.css';
import images from '../images/about-bg.png';

const AboutUs = (props) => {
  const isDark = props.theme === 'dark';
  return (
    <div className={`about-us ${isDark ? 'dark-mode' : ''}`}>
      <section className={`about-us ${isDark ? 'dark-mode' : ''}`} style={{ fontFamily: "'Poppins', sans-serif" }}>
        <div className="about">
          <img src={images} alt="Community Lost and Found illustration" className="pic" />
          <div className="text">
            <h1 className="heading" style={{ color: isDark ? '#f5f5f5' : '#333' }}>
              About Us
            </h1>
            <h2 style={{ color: isDark ? '#f5f5f5' : '#333' }}>
              At our <span>Lost &amp; Found</span>
            </h2>
            <p className="paratext" style={{ color: isDark ? '#f5f5f5' : '#333' }}>
              web app, we are dedicated to reuniting people with their lost belongings and restoring what has been found.
              We understand the stress of losing something valuable and make public reporting, searching, and verified
              claiming fast and reliable.
            </p>
            <div className="data">
              <Link to="/items" className="hire">
                Try Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
