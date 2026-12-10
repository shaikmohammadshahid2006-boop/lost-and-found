import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FiChevronDown } from 'react-icons/fi';
import logo from '../images/Logofornavbar.png';
import './Navbar.css';
import Switch from 'react-switch';
import { GiHamburgerMenu } from 'react-icons/gi';
import { FaTimes } from 'react-icons/fa';
import userIcon from './images/user.png';
import emailIcon from './images/profile.png';
import logoutIcon from './images/logout.png';
import { useAuth } from '../AuthContext';

const Navbar = (props) => {
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setProfileMenuOpen] = useState(false);

  const toggleDropdown = () => {
    setDropdownOpen((prev) => !prev);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const toggleProfileMenu = () => {
    setProfileMenuOpen((prev) => !prev);
  };

  const { user: authUser, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    await signOut();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }) => (isActive ? 'is-active' : undefined);

  return (
    <header className={`header__middle ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
      <div className="container">
        <div className="row">
          <div className="header__middle__logo">
            <NavLink to={authUser ? '/home' : '/login'} aria-label="Lost and Found Home">
              <img src={logo} alt="Lost and Found logo" />
            </NavLink>
            <Switch
              checked={props.theme === 'dark'}
              onChange={() => props.toggleTheme(props.theme)}
              onColor="#2C3245"
              offColor="#E1E2E2"
              onHandleColor="#fff"
              handleDiameter={10}
              uncheckedIcon="🔆"
              checkedIcon="🌙"
              height={25}
              width={57}
              className="theme-toggle-switch"
              aria-label="Toggle dark mode"
            />
          </div>

          <button
            type="button"
            className="hamburger-menu icon-button-reset"
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <FaTimes className="close-icon" aria-hidden="true" /> : <GiHamburgerMenu aria-hidden="true" />}
          </button>

          <div className={`header__middle__menus ${isMobileMenuOpen ? 'mobile-menu-open' : ''}`}>
            <nav className="main-nav" aria-label="Primary navigation">
              <ul className={`main-menu ${isMobileMenuOpen ? 'mobile-view' : ''}`}>
                <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                  <NavLink className={navLinkClass} to="/home">
                    Home
                  </NavLink>
                </li>
                <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                  <NavLink className={navLinkClass} to="/about">
                    About
                  </NavLink>
                </li>
                <li
                  className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}
                  onMouseEnter={() => setDropdownOpen(true)}
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <button
                    type="button"
                    className="icon-button-reset"
                    onClick={toggleDropdown}
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="true"
                    style={{ fontWeight: 600, padding: '8px 0' }}
                  >
                    Report <FiChevronDown aria-hidden="true" />
                  </button>
                  {isDropdownOpen && (
                    <div className="dropdown">
                      <ul className={`dropdown-menu ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                        <li>
                          <NavLink className={navLinkClass} to="/found" onClick={() => setDropdownOpen(false)}>
                            Report Found Item
                          </NavLink>
                        </li>
                        <li>
                          <NavLink className={navLinkClass} to="/lost" onClick={() => setDropdownOpen(false)}>
                            Report Lost Item
                          </NavLink>
                        </li>
                      </ul>
                    </div>
                  )}
                </li>
                <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                  <NavLink className={navLinkClass} to="/items">
                    Items Gallery
                  </NavLink>
                </li>
                <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                  <NavLink className={navLinkClass} to="/helpusfind">
                    Help Us Find
                  </NavLink>
                </li>
                <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                  <NavLink className={navLinkClass} to="/my-activity">
                    My Activity
                  </NavLink>
                </li>
                <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                  <NavLink className={navLinkClass} to="/faq">
                    FAQ
                  </NavLink>
                </li>
                <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                  <NavLink className={navLinkClass} to="/feedback">
                    Feedback
                  </NavLink>
                </li>
                {authUser && (
                  <li className={`menu-item ${props.theme === 'dark' ? 'dark-mode' : ''} ps-3`}>
                    <button
                      type="button"
                      className="icon-button-reset"
                      onClick={toggleProfileMenu}
                      aria-label="Account menu"
                      aria-expanded={isProfileMenuOpen}
                    >
                      <img src={userIcon} alt="User profile" className="user-pic" />
                    </button>
                  </li>
                )}
              </ul>

              {authUser && (
                <div
                  className={`sub-menu-wrap ${isProfileMenuOpen ? 'open-menu' : ''} ${props.theme === 'dark' ? 'dark-mode' : ''}`}
                  id="sub-menu"
                >
                  <div className={`sub-menu ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                    <div className={`user-info ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                      <img src={userIcon} alt="" aria-hidden="true" />
                      <h5>{authUser.user_metadata?.full_name || authUser.email}</h5>
                    </div>
                    <hr />
                    <div className={`sub-menu-item ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                      <img src={emailIcon} alt="" aria-hidden="true" />
                      <p style={{ fontSize: '14px', paddingTop: '16px', fontWeight: '400' }}>{authUser.email}</p>
                    </div>
                    <div className={`sub-menu-item logout ${props.theme === 'dark' ? 'dark-mode' : ''}`}>
                      <img src={logoutIcon} alt="" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="icon-button-reset"
                        style={{ fontSize: '14px', paddingTop: '6px', fontWeight: '400' }}
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
