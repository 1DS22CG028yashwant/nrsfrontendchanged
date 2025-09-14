import React, { useRef, useState } from 'react';
import './ContactUs.css';
import { AboutUsSection } from './AboutUsSection';
import BranchModal from './BranchModal';

const branches = [
  {
    id: 1,
    name: "Neyveli Rajendra Sweets – Main Road",
    address: "117, (6/210), Main Road, Neyveli – 607802",
    image: "/images/2024.jpg",
    mapUrl: "https://www.google.com/maps/embed?pb=!1m18!…",
    gmapsLink: "https://www.google.com/maps?q=117,+Main+Road,+Neyveli+607802"
  },
  {
    id: 2,
    name: "Neyveli Rajendra Sweets – Daily Market",
    address: "Daily Market, Block 19, Neyveli TS – 607803",
    image: "/images/neyveli-dailymarket.jpg",
    mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d62537.677510787544!2d79.4712616261237!3d11.580160072471493!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a54b1496911e647%3A0x1d201dbc14c0f370!2sNeyveli%20Rajendra%20Sweets!5e0!3m2!1sen!2sin!4v1752677149608!5m2!1sen!2sin",
    gmapsLink: "https://www.google.com/maps?q=Neyveli+Rajendra+Sweets"
  },
  {
    id: 3,
    name: "Neyveli Rajendra Sweets – NH36, Ashok Nagar",
    address: "National Highway No 36, Ashok Nagar, Vadakuthu – 607308",
    image: "/images/neyveli-ashoknagar.jpg",
    mapUrl: "<PASTE_VALID_EMBED_URL_HERE>",
    gmapsLink: "https://www.google.com/maps?q=NH36,+Ashok+Nagar,+Vadakuthu+607308"
  }
];

export const ContactUs = () => {
  const aboutRef = useRef(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [showImage2, setShowImage2] = useState(false);

  const scrollToAbout = () => {
    aboutRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="contact-container">
      {/* Hero Section with image transition */}
      <div
        className="hero-image-transition"
        onMouseMove={(e) => {
          const width = e.currentTarget.offsetWidth;
          const x = e.nativeEvent.offsetX;
          setShowImage2(x > width / 2);
        }}
      >
        <img
          src="/images/img11.jpg"
          alt="Store View 1"
          className={`hero-img img1 ${showImage2 ? 'hide' : ''}`}
        />
        <img
          src="/images/img12.jpg"
          alt="Store View 2"
          className={`hero-img img2 ${showImage2 ? 'show' : ''}`}
        />
        <div className="hero-text">
          
          <button className="about-us-btn" onClick={scrollToAbout}>About Us</button>
        </div>
      </div>

      {/* Branches Section */}
      <div className="branches-section">
        <h2>Our Branches</h2>
        <div className="branches-list">
          {branches.map(branch => (
            <div key={branch.id} className="branch-card" onClick={() => setSelectedBranch(branch)}>
              <img src={branch.image} alt={branch.name} />
              <h3>{branch.name}</h3>
              <p>{branch.address}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {selectedBranch && (
        <BranchModal branch={selectedBranch} onClose={() => setSelectedBranch(null)} />
      )}

      {/* About Us Timeline Section */}
      <div ref={aboutRef}>
        <AboutUsSection />
      </div>

      {/* Contact Form */}
      <div className="contact-form-section">
        <h2>Send Us a Message</h2>
        <form className="contact-form">
          <input type="text" placeholder="Your Name" required />
          <input type="email" placeholder="Your Email" required />
          <textarea placeholder="Your Message" rows="6" required></textarea>
          <button type="submit">Send Message</button>
        </form>
      </div>
    </div>
  );
};
