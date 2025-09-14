import React, { useEffect, useRef, useState } from 'react';
import './AboutUsSection.css';

export const AboutUsSection = () => {
  const timelineRef = useRef(null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [mouseY, setMouseY] = useState(null);

  // Scroll-based glowing dot positioning
  const handleScroll = () => {
    if (timelineRef.current) {
      const rect = timelineRef.current.getBoundingClientRect();
      const height = timelineRef.current.offsetHeight;
      const scrollY = window.scrollY + window.innerHeight / 2;
      const top = rect.top + window.scrollY;
      const progress = Math.min(Math.max((scrollY - top) / height, 0), 1);
      const position = progress * height;
      setScrollPosition(position);
    }
  };

  // Mouse tracking
  const handleMouseMove = (e) => {
    setMouseY(e.clientY);
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousemove', handleMouseMove);
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const timelineData = [
    {
      year: '1964',
      title: 'Our Journey Begins',
      desc: ' Rajendra Sweets was founded by Mr. Rajendran in Neyveli.',
      img: '/images/mandharakuppam.jpg',
    },
    {
      year: '1982',
      title: 'Sweet Expansion',
      desc: 'Business expanded with the opening of a second successful outlet.',
      img: '/images/1982.jpg',
    },
    {
      year: '2000',
      title: 'Second Outlet',
      desc: 'Second outlet launched in heart of Neyveli Township, gaining popularity.',
      img: '/images/township.jpg',
    },
    {
      year: '2004',
      title: 'Third Outlet',
      desc: 'Third outlet opened near Neyveli Arch Gate, expanding customer base.',
      img: '/images/indiranagar.jpg',
    },
    {
      year: '2024',
      title: 'Online Expansion',
      desc: ' Legacy continues with modern vision, innovation, and new growth opportunities.',
      img: '/images/2024.jpg',
    },
  ];

  return (
    <div className="about-section">
      {/* Founder Section */}
      <div className="founder-section">
        <div className="founder-frame">
          <img src="/images/founder.jpeg" alt="Founder" />
        </div>
        <div className="founder-info">
          <h2>Meet Our Founder</h2>
          <p>
            Rajendra Sweets was founded in 1964 by Mr. Rajendran in Neyveli. Through dedication and hard work, he expanded the business despite many challenges. After moving to Chennai, his elder daughter **Mrs. Anandhavalli** took over the management, continuing the legacy with a perfect blend of tradition, quality, and modern vision.

          </p>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="timeline-wrapper" ref={timelineRef}>
        <div className="timeline-line" />
        <div
          className="glowing-dot"
          style={{
            top: `${scrollPosition + (mouseY ? (mouseY - window.innerHeight / 2) * 0.05 : 0)}px`,
          }}
        />
        {timelineData.map((item, index) => (
          <div
            key={index}
            className={`timeline-entry ${index % 2 === 0 ? 'left' : 'right'}`}
          >
            <div className="timeline-inner">
              <img src={item.img} alt={item.year} className="timeline-img" />
              <div className="timeline-content">
                <h3>{item.year}</h3>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
