import React, { useState } from 'react';
import './DescriptionBox.css';

export const DescriptionBox = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const sections = [
    { title: 'FAQ', content: 'Welcome to Neyveli Rajendra Sweets! Store our sweets in airtight containers, in a cool, dry place for lasting freshness. We cater to all with vegan, gluten-free, and sugar-free options—check product details or contact us for help. Looking to gift? Create your own custom sweet box, beautifully packed for any occasion. For more assistance, reach out to our friendly team. We’re here to make your sweet experience truly unforgettable!' },
    { title: 'Shelf Life', content: 'Best before 30 days from packaging' },
    { title: 'Allergen Declaration', content: 'Contains nuts and dairy products' },
    { title: 'Return and Refund', content: 'At Neyveli Rajendra Sweets, we craft every sweet with love, care, and premium ingredients to bring you an unforgettable taste experience. As our products are perishable, we are unable to accept returns once delivered. Your safety and satisfaction remain our top priority.If your order arrives damaged, incorrect, or needs cancellation before dispatch, please contact our customer care team immediately with your details. We will work with you to provide the best possible solution, whether it’s a replacement or refund. Your happiness matters to us, and we are committed to ensuring every experience remains truly sweet.' },
  ];

  return (
    <div className="descriptionbox-accordion">
      {sections.map((section, index) => (
        <div key={index} className="accordion-section">
          <div
            className="accordion-header"
            onClick={() => toggleAccordion(index)}
          >
            <h4>{section.title}</h4>
            <span>{activeIndex === index ? '-' : '+'}</span>
          </div>
          {activeIndex === index && (
            <div className="accordion-content">
              <p>{section.content}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
