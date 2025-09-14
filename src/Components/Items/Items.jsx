// Items.jsx
import React from 'react';
import './Items.css';
import { Link } from 'react-router-dom';

export const Items = (props) => {
  // Choose first image from images array or fallback to image string
  const displayImage =
    Array.isArray(props.images) && props.images.length > 0
      ? props.images[0]
      : props.image || '';

  // Format currency
  const fmt = (v) => {
    if (!v) return '—';
    return `Rs. ${Number(v).toLocaleString('en-IN')}`;
  };

  const subtitle = props.subtitle || props.tagline || props.short_description || '';

  return (
    <Link to={`/product/${props.id}`} className="product-link">
      <div className="items product-card">
        {/* Image */}
        <div className="image-wrap">
          {displayImage ? (
            <img
              onClick={() => window.scrollTo(0, 0)}
              src={displayImage}
              alt={props.name}
              className="item-image"
            />
          ) : (
            <div className="image-placeholder">No Image</div>
          )}
        </div>

        {/* Content */}
        <div className="card-content">
          <div className="title-block">
            <h3 className="item-title">{props.name}</h3>
            {subtitle && <div className="item-subtitle">{subtitle}</div>}
          </div>

          <div className="price-block">
            {props.old_price && (
              <div className="item-price-old">{fmt(props.old_price)}</div>
            )}
            <div className="item-price-new">{fmt(props.new_price)}</div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default Items;
