import React, { useEffect, useState } from 'react';
import './Popular.css';
import Items from '../Items/Items';

export const Popular = () => {
  const [popularProducts, setPopularProducts] = useState([]);

  useEffect(() => {
    fetch('http://localhost:4000/popular')
      .then((response) => response.json())
      .then((data) => setPopularProducts(data));
  }, []);

  return (
    <div className='popular'>
      <div className="popular-title">
        <h1>Frequently Ordered</h1>
        <hr />
      </div>
      <div className="popular-item">
        {popularProducts.map((item, i) => (
          <div
            key={i}
            data-aos="fade-up"
            data-aos-delay={i * 100}
            data-aos-duration="800"
          >
            <Items
              id={item.id}
              name={item.name}
              image={item.image}       // fallback for old products
              images={item.images}     // primary for new products
              new_price={item.new_price}
              old_price={item.old_price}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
