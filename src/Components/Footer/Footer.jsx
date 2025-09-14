import React from 'react';
import './Footer.css';

export const Footer = () => {
  return (
    <footer className='footer'>
      <div className="footer-top">

        {/* Left: Logo and tagline */}
        <div className="footer-logo-section">
          <img src="/images/logo_big.png" alt="Neyveli Rajendra Sweets" className="footer-logo-img" />
          <h2 className="footer-brand">Neyveli Rajendra Sweets</h2>
          <p className="footer-tagline">Serving sweetness since 1980</p>
        </div>

        {/* Information */}
        <div className="footer-column">
          <h3>Information</h3>
          <ul className="footer-links">
            <li><a href="/">Home</a></li>
            <li><a href="/refund_returns">Return and Refund Policy</a></li>
            <li><a href="/terms">Terms and Conditions</a></li>
            <li><a href="/privacy">Privacy Policy</a></li>
          </ul>
        </div>

        {/* Quick Links */}
        <div className="footer-column">
          <h3>Quick Links</h3>
          <ul className="footer-links">
            <li><a href="/contact">Contact Us</a></li>
          </ul>
          <div className="footer-socials">
            <a
              href="https://www.instagram.com/neyveli_rajendra_sweets/?hl=en"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
            >
              <img src="/images/instagram_icon.png" alt="Instagram" />
            </a>
            <a
              href="https://wa.me/916380326587"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-icon-link"
            >
              <img src="/images/whatsapp_icon.png" alt="WhatsApp" />
            </a>
          </div>
        </div>

        {/* Quick Shop */}
        <div className="footer-column">
          <h3>Quick Shop</h3>
          <ul className="footer-links">
            <li><a href="/sweets">Sweets</a></li>
            <li><a href="/snacks">Snacks</a></li>
            <li><a href="/bakery">Bakery</a></li>
          </ul>
        </div>

        {/* Opening Hours */}
        <div className="footer-hours">
          <h3>Opening Hours</h3>
          <p>Mon – Sat: 8 AM – 9 PM</p>
          <p>Sun: 9 AM – 1 PM</p>
        </div>

        {/* Location */}
        <div className="footer-location">
          <h3>Visit Us</h3>
          <p>Shop No. 4, Market Street,<br />Neyveli, Tamil Nadu - 607801</p>
          <a
            href="https://www.google.com/maps?q=Neyveli+Rajendra+Sweets"
            target="_blank"
            rel="noopener noreferrer"
          >
            📍 View on Map
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <hr />
        <p>© {new Date().getFullYear()} Neyveli Rajendra Sweets | Made by Yashwant K</p>
      </div>
    </footer>
  );
};
