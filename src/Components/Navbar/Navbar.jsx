// Navbar.jsx
import React, { useContext, useEffect, useState } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import './Navbar.css';
import { Link } from 'react-router-dom';
import { HomeContext } from '../../Context/HomeContext';
import axios from 'axios';

export const Navbar = () => {
  const [menu, setMenu] = useState("home");
  const { getTotalCartItems } = useContext(HomeContext);
  const [menuVisible, setMenuVisible] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [userData, setUserData] = useState({ name: '', id: '', role: '' });

  const dropdown_toggle = () => {
    setMenuVisible(prev => !prev);
  };

  const isLoggedIn = !!localStorage.getItem('auth-token');

  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem('auth-token');
      if (!token) return;
      try {
        const response = await axios.get('http://localhost:4000/getuser', {
          headers: { 'auth-token': token }
        });
        const { username, id, role } = response.data;
        setUserData({ name: username, id, role });
      } catch (err) {
        console.error('Failed to fetch user data', err);
      }
    };

    if (isLoggedIn) {
      fetchUserData();
    }
  }, [isLoggedIn]);

  const isAdminOrManager = userData.role === 'admin' || userData.role === 'manager';

  const announcements = [
    "Diwali and Ayudha Pooja bookings — Call 93846 61555",
    "Samples and customization available",
    "Place your corporate bookings for Diwali & Ayudha",
    "Free shipping for orders above ₹2000"
  ];
  const doubledAnnouncements = [...announcements, ...announcements];

  const [tickerVisible, setTickerVisible] = useState(true);

  useEffect(() => {
    setTickerVisible(window.scrollY === 0);
    const onScroll = () => setTickerVisible(window.scrollY === 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div
        className={`top-ticker ${tickerVisible ? 'visible' : 'hidden'}`}
        tabIndex="0"
        aria-live="polite"
        role="region"
        aria-label="Announcements"
        aria-hidden={tickerVisible ? "false" : "true"}
      >
        <div className="ticker__wrap">
          <div className="ticker__move" style={{ animationDuration: "18s" }}>
            {doubledAnnouncements.map((msg, i) => (
              <span key={i} className="ticker__item">{msg}</span>
            ))}
          </div>
        </div>
      </div>

      <div className={`navbar ${tickerVisible ? 'with-ticker' : ''}`}>
        <div className="nav-logo">
          <img src="/images/logo.png" alt="Logo" style={{ width: '150px', height: 'auto' }} />
          <p>Neyveli Rajendra Sweets</p>
        </div>

        <img
          className='nav-dropdown'
          onClick={dropdown_toggle}
          src="/images/nav_dropdown.png"
          alt="dropdown"
          style={{
            transform: menuVisible ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease',
            cursor: 'pointer'
          }}
        />

        <ul className={`nav-menu ${menuVisible ? 'nav-menu-visible' : ''}`}>
          {['home', 'snacks', 'sweets', 'bakery', 'contact'].map((item) => (
            <li key={item} onClick={() => setMenu(item)}>
              <Link to={`/${item === 'home' ? '' : item}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </Link>
              {menu === item && <hr />}
            </li>
          ))}
        </ul>

        <div className="nav-login-cart">
          {isLoggedIn ? (
            <>
              {/* 👇 Only admin or manager see this button */}
              {isAdminOrManager && (
                <button
                  onClick={() => window.open('http://localhost:5173', '_blank')}
                  style={{ marginRight: 12 }}
                >
                  Admin Panel
                </button>
              )}

              <button
                onClick={() => {
                  localStorage.removeItem('auth-token');
                  window.location.replace('/');
                }}
              >
                Logout
              </button>

              <div className="nav-cart-icon">
                <Link to="/cart">
                  <img src="/images/cart_icon.png" alt="cart" />
                  {getTotalCartItems() > 0 && (
                    <div className="nav-cart-count">{getTotalCartItems()}</div>
                  )}
                </Link>
              </div>

              <div
                className="nav-profile-icon"
                onClick={() => setShowProfile(prev => !prev)}
              >
                <FaUserCircle size={28} style={{ color: "#1d1d1f", cursor: "pointer" }} />
              </div>
            </>
          ) : (
            <Link to='/login'>
              <button>Login</button>
            </Link>
          )}
        </div>
      </div>

      {isLoggedIn && showProfile && (
        <div className="profile-dropdown">
          <p><strong>Username:</strong> {userData.name || 'Loading...'}</p>
          <p><strong>User ID:</strong> #{userData.id || '...'}</p>
          <p><strong>Role:</strong> {userData.role || 'customer'}</p>
          <hr />
          <Link to="/orders" className="profile-link">View Orders</Link>
          <Link to="/account-settings" className="profile-link">Account Settings</Link>

          {/* 👇 also add Admin Panel in dropdown */}
          {isAdminOrManager && (
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.open('http://localhost:5173', '_blank');
              }}
              className="profile-link"
            >
              Admin Panel
            </a>
          )}

          <Link to="/" onClick={() => {
            localStorage.removeItem('auth-token');
            window.location.replace('/');
          }} className="profile-link">Logout</Link>
        </div>
      )}
    </>
  );
};

export default Navbar;
