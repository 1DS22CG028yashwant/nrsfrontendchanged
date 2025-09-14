import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./PaymentFailure.css";

const PaymentFailure = () => {
  const { search } = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(search);
  const txnid = params.get("txnid");
  const orderId = params.get("orderId");
  const message = params.get("message"); // optional error message from gateway

  const handleReturnToCart = () => {
    navigate("/cart");
  };

  const handleRetry = () => {
    if (orderId) {
      navigate(`/checkout?orderId=${encodeURIComponent(orderId)}`);
    } else {
      // fallback to cart if no order context
      navigate("/cart");
    }
  };

  const supportEmail = "support@yourcompany.com"; // <-- change to your support email
  const supportSubject = encodeURIComponent(
    `Payment failed - ${orderId || txnid || "unknown"}`
  );
  const supportBody = encodeURIComponent(
    `Hello,\n\nMy payment failed. Details:\nOrder ID: ${orderId || "—"}\nTxn ID: ${txnid || "—"}\nGateway message: ${message || "—"}\n\nPlease assist.\n\nThanks,`
  );

  return (
    <div className="pf-page">
      <div className="pf-card" role="alert" aria-live="assertive">
        <div className="pf-left">
          <div className="pf-badge">✕</div>

          <h1 className="pf-title">Payment Failed</h1>
          <p className="pf-sub">
            Oops — we couldn't process your payment. No worries, you can try again or
            return to your cart.
          </p>

          <div className="pf-meta">
            <div className="meta-row">
              <div className="meta-label">Transaction ID</div>
              <div className="meta-value">{txnid || "—"}</div>
            </div>

            <div className="meta-row">
              <div className="meta-label">Order ID</div>
              <div className="meta-value">{orderId || "—"}</div>
            </div>

            {message && (
              <div className="meta-row">
                <div className="meta-label">Gateway message</div>
                <div className="meta-value small">{message}</div>
              </div>
            )}
          </div>

          <div className="pf-actions">
            <button className="btn primary" onClick={handleRetry}>
              Retry Payment
            </button>

            <button className="btn" onClick={handleReturnToCart}>
              Return to Cart
            </button>

            <a
              className="btn outline"
              href={`mailto:${supportEmail}?subject=${supportSubject}&body=${supportBody}`}
            >
              Contact Support
            </a>
          </div>

          <div className="pf-note">
            If the payment was debited from your bank, it will be reversed automatically
            within a few business days. Contact support if you need faster help.
          </div>
        </div>

        <div className="pf-right" aria-hidden="true">
          <div className="pf-visual">
            <svg width="120" height="120" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="10" fill="#fff3f3" />
              <path fill="#e11d48" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm3.3 13.3L13.3 12 15.3 10l-1.4-1.4L12 10.6 10 8.6 8.6 10 10.6 12 8.6 14l1.4 1.4L12 13.4l2 2z"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentFailure;
