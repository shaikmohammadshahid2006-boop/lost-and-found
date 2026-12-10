import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="sb__footer__section__padding">
        <nav className="sb__footer-links" aria-label="Footer navigation">
          <div className="sb__footer-links_div">
            <h4>Quick Links</h4>
            <Link to="/home">
              <p>Home</p>
            </Link>
            <Link to="/about">
              <p>About Us</p>
            </Link>
            <Link to="/faq">
              <p>FAQ</p>
            </Link>
            <Link to="/feedback">
              <p>Feedback</p>
            </Link>
          </div>
          <div className="sb__footer-links_div">
            <h4>Services</h4>
            <Link to="/lost">
              <p>Report Lost Item</p>
            </Link>
            <Link to="/found">
              <p>Report Found Item</p>
            </Link>
            <Link to="/items">
              <p>See Items Gallery</p>
            </Link>
            <Link to="/helpusfind">
              <p>Help Us Find</p>
            </Link>
            <Link to="/my-activity">
              <p>My Activity &amp; Matches</p>
            </Link>
          </div>
        </nav>
        <hr />

        <div className="sb__footer-below">
          <div className="sb__footer-copyright">
            <p>@{new Date().getFullYear()} Lost &amp; Found. All rights reserved.</p>
          </div>
          <div className="sb__footer-below-links">
            <Link to="/faq">
              <div><p>Privacy &amp; Safety</p></div>
            </Link>
            <Link to="/about">
              <div><p>Community Guidelines</p></div>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
