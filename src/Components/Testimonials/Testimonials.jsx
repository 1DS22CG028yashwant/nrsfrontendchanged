import React, { useEffect, useState } from 'react';
import './Testimonials.css';

const testimonials = [
  {
    name: "Abhishek Kapoor",
    title: "Manager, Global Bank",
    content: "We make sure to have any one of their product always in our shelves. Must-have in your kitchen if you have a sweet tooth.",
    image: "/images/testimonial1.jpg",
    bgColor: "#ffffff"
  },
  {
    name: "Gaurav Singh",
    title: "Design Head, New Delhi",
    content: "I always keep travelling for work and hence keep one box. Even opened in my suitcase, and they are completely travel friendly.",
    image: "/images/testimonial2.jpg",
    bgColor: "#ffe6e6"
  },
  {
    name: "Monikaa Rawat",
    title: "Housewife, Lucknow",
    content: "In this price point and portion sizes, this is a must-have brand if you love authentic Indian sweets.",
    image: "/images/testimonial3.jpg",
    bgColor: "#ffffff"
  },
  {
    name: "Priya Menon",
    title: "Content Creator, Bangalore",
    content: "Absolutely love the presentation and freshness. It’s my go-to gift for festive occasions.",
    image: "/images/testimonial4.jpg",
    bgColor: "#ffe6f0"
  }
];

export const Testimonials = () => {
  const [startIndex, setStartIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStartIndex(prev => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getVisibleTestimonials = () => {
    const visible = [];
    for (let i = 0; i < 3; i++) {
      visible.push(testimonials[(startIndex + i) % testimonials.length]);
    }
    return visible;
  };

  return (
    <div className="testimonial-section">
      <h2>Verified, <strong>Honest Reviews</strong></h2>
      <div className="testimonial-carousel">
        {getVisibleTestimonials().map((item, index) => (
          <div
            key={index}
            className={`testimonial-card ${index === 1 ? 'active' : ''}`} // 🟠 Highlight middle card
            style={{ backgroundColor: item.bgColor }}
          >
            <div className="stars">★★★★★</div>
            <h3>{item.title}</h3>
            <p>{item.content}</p>
            <img src={item.image} alt={item.name} />
            <h4>{item.name}</h4>
            <span className="designation">{item.title}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
