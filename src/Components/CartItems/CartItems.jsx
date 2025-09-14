import React, { useContext, useState, useEffect } from 'react';
import './CartItems.css';
import { HomeContext } from '../../Context/HomeContext';
import { useNavigate } from 'react-router-dom';

export const CartItems = () => {
  const {
    getTotalCartAmount,
    all_product,
    cartItems,
    removeFromCart,
    clearCart,
  } = useContext(HomeContext);

  const [mobile, setMobile] = useState(localStorage.getItem('checkout-mobile') || '');
  const [mobileError, setMobileError] = useState('');
  const navigate = useNavigate();

  const [totalItems, setTotalItems] = useState(0);
  useEffect(() => {
    let t = 0;
    for (const pid in cartItems) {
      const weights = cartItems[pid] || {};
      for (const w in weights) {
        const q = Number(weights[w] || 0);
        if (q > 0) t += q;
      }
    }
    setTotalItems(t);
  }, [cartItems]);

  const isValidMobile = (number) => /^[6-9]\d{9}$/.test(number);

  const placeOrder = () => {
    if (!isValidMobile(mobile)) {
      setMobileError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setMobileError("");
    localStorage.setItem("checkout-mobile", mobile);
    navigate("/checkout");
  };

  // new handler that blocks checkout when cart empty
  const handleProceedClick = () => {
    if (!totalItems || totalItems <= 0) {
      // prompt user to add items
      return alert('Your cart is empty — please add items to cart before checkout.');
    }
    // allow normal flow
    placeOrder();
  };

  const findProduct = (productKey) => {
    if (!Array.isArray(all_product)) return null;
    return all_product.find(
      (p) =>
        String(p.id) === String(productKey) ||
        String(p._id) === String(productKey)
    ) || null;
  };

  // When clicking X, send removeAll: true so the backend removes that weight entry from DB
  const handleRemoveClick = ({ productKey, netWeight }) => {
    const product = findProduct(productKey);
    const idToSend = product ? (product.id ?? product._id) : productKey;

    if (idToSend === undefined || idToSend === null) {
      console.warn('handleRemoveClick: id missing', { productKey, netWeight, product });
      return alert('Cannot remove this product right now.');
    }

    // request full removal of this weight entry (not just decrement)
    removeFromCart({ id: idToSend, netWeight, removeAll: true });
  };

  const entries = Object.entries(cartItems || {});

  return (
    <div className='cartitems'>
      <div className="cartitems-format-main">
        <p>Products</p>
        <p>Title</p>
        <p>Price</p>
        <p>Weight</p>
        <p>Quantity</p>
        <p>Total</p>
        <p>Remove</p>
      </div>

      <hr />

      {entries.length === 0 && (
        <div style={{ padding: 20, color: '#666' }}>Your cart is empty.</div>
      )}

      {
        entries.flatMap(([productKey, weights]) => {
          const product = findProduct(productKey);

          if (!product) {
            const anyQty = Object.values(weights || {}).some(q => Number(q) > 0);
            if (!anyQty) return [];

            return Object.entries(weights || {}).map(([netWeight, qty]) => {
              if (Number(qty) <= 0) return null;
              return (
                <div key={`${productKey}-${netWeight}`} >
                  <div className="cartitems-format">
                    <img
                      src="https://via.placeholder.com/70"
                      alt="Product"
                      className="carticon-product-icon"
                    />
                    <p>Product removed</p>
                    <p>—</p>
                    <p>{netWeight}</p>
                    <button className="cartitems-quantity">{qty}</button>
                    <p>—</p>
                    <img
                      src="/images/cart_cross_icon.png"
                      alt="Remove"
                      onClick={() => handleRemoveClick({ productKey, netWeight })}
                      style={{ cursor: 'pointer' }}
                    />
                  </div>
                  <hr/>
                </div>
              );
            });
          }

          return Object.entries(weights || {}).map(([netWeight, qty]) => {
            qty = Number(qty || 0);
            if (qty <= 0) return null;

            const productImage = (Array.isArray(product.images) && product.images[0]) || product.image || "https://via.placeholder.com/70";
            const price = Number(product.new_price || product.price || 0);
            const itemTotal = price * qty;

            return (
              <div key={`${productKey}-${netWeight}`}>
                <div className="cartitems-format">
                  <img
                    src={productImage}
                    alt={product.name || "Product"}
                    className="carticon-product-icon"
                    onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/70"; }}
                  />
                  <p>{product.name}</p>
                  <p>₹{price}</p>
                  <p>{netWeight}</p>
                  <button className="cartitems-quantity">{qty}</button>
                  <p>₹{itemTotal}</p>
                  <img
                    src="/images/cart_cross_icon.png"
                    alt="Remove"
                    onClick={() => handleRemoveClick({ productKey, netWeight })}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
                <hr />
              </div>
            );
          });
        })
      }

      <div className="cartitems-down">
        <div className="cartitems-total">
          <h1>Cart Total</h1>
          <div>
            <div className="cartitems-total-item">
              <p>Subtotal</p>
              <p>₹{getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cartitems-total-item">
              <p>Shipping Charges</p>
              <p>Free</p>
            </div>
            <hr />
            <div className="cartitems-total-item">
              <h3>Total</h3>
              <h3>₹{getTotalCartAmount()}</h3>
            </div>
          </div>

          <div style={{ marginTop: 12, marginBottom: 8, color: '#666' }}>
            <strong>Items:</strong> {totalItems}
            <button
              onClick={() => {
                if (!Object.keys(cartItems || {}).length) return alert('Cart already empty');
                if (!window.confirm('Clear entire cart?')) return;
                clearCart();
              }}
              style={{ marginLeft: 12, padding: '6px 10px', cursor: 'pointer', borderRadius: 6 }}
            >
              Clear Cart
            </button>
          </div>

          <div className="mobile-entry" style={{ marginTop: '20px' }}>
            <label>📱 Enter Mobile Number:</label>
            <input
              type="tel"
              placeholder="e.g. 9876543210"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              maxLength={10}
              style={{ padding: "8px", width: "100%", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            {mobileError && <p style={{ color: "red", fontSize: "13px", marginTop: "4px" }}>{mobileError}</p>}
          </div>

          <button
            onClick={handleProceedClick}
            disabled={!isValidMobile(mobile) || !totalItems || totalItems <= 0}
            style={{
              marginTop: "14px",
              opacity: (isValidMobile(mobile) && totalItems > 0) ? 1 : 0.6,
              cursor: (isValidMobile(mobile) && totalItems > 0) ? "pointer" : "not-allowed"
            }}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItems;
