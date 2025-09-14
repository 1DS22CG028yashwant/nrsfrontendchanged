import React from "react";
import "./ReturnRefundPolicy.css"; // Optional for custom styling

export default function ReturnRefundPolicy() {
  return (
    <div className="return-policy-container">
      <h1>Return & Refund Policy</h1>
      <p>
        At <strong>Neyveli Rajendra Sweets</strong>, we take pride in the
        quality and freshness of our products. Due to the perishable nature of
        sweets, we unfortunately cannot accept returns once an order has been
        delivered.
      </p>
      <p>
        However, if you receive a product that is damaged, defective, or not as
        described, please contact us within <strong>24 hours</strong> of
        delivery with your order details and photographs of the item.
      </p>
      <p>
        After reviewing your request, if approved, we will issue a replacement
        or a full refund, depending on the circumstances. Refunds will be
        processed within <strong>5–7 business days</strong> to the original
        payment method.
      </p>
      <p>
        For assistance, reach us at:{" "}
        <a href="mailto:support@neyvelirajendrasweets.com">
          support@neyvelirajendrasweets.com
        </a>{" "}
        or call us at <strong>+91-XXXXXXXXXX</strong>.
      </p>
    </div>
  );
}
