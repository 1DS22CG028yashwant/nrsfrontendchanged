import React from "react";
import "./FreshnessSlider.css";

export default function FreshnessSlider() {
  return (
    <div className="red-banner">
      <div className="red-banner-item">
        <img src="/images/india.png" alt="Loved by India" className="red-banner-icon" />
        <h3>Loved By India</h3>
        <p>Loved by 5 lakh+ customers</p>
      </div>
      <div className="red-banner-item">
        <img src="/images/hand-made.png" alt="Handmade" className="red-banner-icon" />
        <h3>Handmade</h3>
        <p>Every piece is made with love</p>
      </div>
      <div className="red-banner-item">
        <img src="/images/fast-delivery.png" alt="Ships in 5-7 days" className="red-banner-icon" />
        <h3>Ships In 5-7 Days</h3>
        <p>Write to us to expedite your order</p>
      </div>
      <div className="red-banner-item">
        <img src="/images/no-preservatives.png" alt="No Preservatives" className="red-banner-icon" />
        <h3>No Preservatives</h3>
        <p>Pure taste, naturally fresh</p>
      </div>
    </div>
  );
}
