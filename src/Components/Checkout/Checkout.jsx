import React, { useState, useContext, useEffect } from "react";
import "./Checkout.css";
import { HomeContext } from "../../Context/HomeContext";
import { useNavigate } from "react-router-dom";

const Checkout = () => {
  const [formData, setFormData] = useState({
    mobile: localStorage.getItem("checkout-mobile") || "",
    email: "",
    name: "",
    address: "",
    apartment: "",
    city: "",
    state: "",
    pincode: "",
    saveInfo: false,
  });
  const [easebuzzLoaded, setEasebuzzLoaded] = useState(false);

  const { cartItems, all_product, getTotalCartAmount } = useContext(HomeContext);
  const navigate = useNavigate();

  const states = [
    "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh",
    "Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka",
    "Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya",
    "Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim",
    "Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand",
    "West Bengal"
  ];

  useEffect(() => {
    const script = document.createElement("script");
    script.src =
      "https://ebz-static.s3.ap-south-1.amazonaws.com/easecheckout/v2.0.0/easebuzz-checkout-v2.min.js";
    script.async = true;

    script.onload = () => {
      setEasebuzzLoaded(true);
      console.log("Easebuzz script loaded!");
    };

    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  async function forwardEasebuzzResponseToServer(responseObj) {
    try {
      const r = await fetch("http://localhost:4000/api/easebuzz/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(responseObj),
      });
      const data = await r.json();
      console.log("Server verify response:", data);
      return data;
    } catch (err) {
      console.error("Error forwarding Easebuzz response to server:", err);
      return { success: false, error: "network" };
    }
  }

  const initiatePayment = async () => {
    try {
      if (!easebuzzLoaded) {
        alert("Payment system still loading, please wait...");
        return;
      }

      if (!formData.name || !formData.email || !formData.mobile) {
        alert("Please enter name, email and mobile before paying.");
        return;
      }

      // Build items array from cart
      const items = Object.entries(cartItems).flatMap(([productId, weights]) => {
        const product = all_product.find((p) => p.id === Number(productId));
        if (!product) return [];
        return Object.entries(weights)
          .map(([netWeight, qty]) => {
            if (qty > 0) {
              return {
                productId: product.id,
                productName: product.name,
                image: product.images?.[0] || "",
                netWeight,
                quantity: qty,
                pricePerUnit: product.new_price,
                totalPrice: product.new_price * qty,
              };
            }
            return null;
          })
          .filter(Boolean);
      });

      const totalAmount = Number(getTotalCartAmount()).toFixed(2);

      // Payment + Order details
      const paymentDetails = {
        txnid: "TXN" + Date.now(),
        name: formData.name,
        email: formData.email,
        phone: formData.mobile.replace(/\D/g, "").slice(0, 10),
        amount: totalAmount,
        productinfo: "Order from sweets shop",
        surl: "http://localhost:4000/api/payment-success",
        furl: "http://localhost:4000/api/payment-fail",

        // ✅ Full address
        address1: formData.address,
        address2: formData.apartment,
        city: formData.city,
        state: formData.state,
        country: "India",
        zipcode: formData.pincode,

        // ✅ Items
        items,
      };

      const response = await fetch("http://localhost:4000/api/initiate-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentDetails),
      });

      const data = await response.json();
      if (!data || !data.success || !data.access_key) {
        console.error("Failed to get access_key from backend", data);
        alert("Payment initiation failed. Try again.");
        return;
      }

      const access_key = data.access_key;
      const options = {
        access_key,
        theme: "#123456",
        customer: {
          name: formData.name,
          email: formData.email,
          phone: formData.mobile.replace(/\D/g, "").slice(0, 10),
        },
        onResponse: async function (res) {
          console.log("Easebuzz response:", res);
          const serverResult = await forwardEasebuzzResponseToServer(res);
          if (serverResult && serverResult.success && serverResult.status === "success") {
            navigate(`/payment-success?txnid=${encodeURIComponent(serverResult.txnid)}`);
          } else {
            navigate(
              `/payment-failure?txnid=${encodeURIComponent(
                res.txnid || paymentDetails.txnid
              )}`
            );
          }
        },
      };

      const checkout = new window.EasebuzzCheckout("6VHR3ANYF", "test");
      checkout.initiatePayment(options);
    } catch (err) {
      console.error("Payment error:", err);
      alert("Payment error. Check console for details.");
    }
  };

  return (
    <div className="checkout-container">
      <div className="checkout-left">
        <h2>Contact Information</h2>
        <div className="form-group">
          <label>Mobile Number</label>
          <input
            type="tel"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
            placeholder="Enter your mobile number"
          />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
          />
        </div>

        <h2>Delivery Address</h2>
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Full Name"
          />
        </div>
        <div className="form-group">
          <label>Address</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Street address"
          />
        </div>
        <div className="form-group">
          <label>Apartment, suite, house number (optional)</label>
          <input
            type="text"
            name="apartment"
            value={formData.apartment}
            onChange={handleChange}
            placeholder="Apartment, suite, house number"
          />
        </div>

        <div className="form-row">
          <div className="form-group half">
            <label>City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="City"
            />
          </div>
          <div className="form-group half">
            <label>State</label>
            <select name="state" value={formData.state} onChange={handleChange}>
              <option value="">Select State</option>
              {states.map((state, idx) => (
                <option key={idx} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Pincode</label>
          <input
            type="text"
            name="pincode"
            value={formData.pincode}
            onChange={handleChange}
            placeholder="Pincode"
          />
        </div>

        <div className="form-group checkbox-group">
          <input
            type="checkbox"
            name="saveInfo"
            checked={formData.saveInfo}
            onChange={handleChange}
          />
          <label>Save this information for next time</label>
        </div>

        <div className="pay-now-container">
          <button className="apple-pay-button" onClick={initiatePayment}>
            <span>Pay Now</span>
          </button>
        </div>
      </div>

      <div className="checkout-right">
        <h3>Your Order</h3>
        <div className="order-summary">
          {Object.entries(cartItems).flatMap(([productId, weights]) => {
            const product = all_product.find((p) => p.id === Number(productId));
            if (!product) return [];
            return Object.entries(weights).map(([netWeight, qty]) => {
              if (qty > 0) {
                const imageUrl = product.images?.[0] || "https://via.placeholder.com/70";
                return (
                  <div key={productId + netWeight} className="summary-item">
                    <div className="summary-img-wrapper">
                      <img src={imageUrl} alt={product.name} className="summary-img" />
                      <span className="summary-qty-badge">{qty}</span>
                    </div>
                    <div className="summary-details">
                      <div className="summary-name">{product.name}</div>
                      <div className="summary-weight">{netWeight}</div>
                    </div>
                    <div className="summary-price">
                      ₹{(product.new_price * qty).toFixed(2)}
                    </div>
                  </div>
                );
              }
              return null;
            });
          })}
          <hr />
          <div className="summary-total-line">
            <span>Subtotal</span>
            <span>₹{getTotalCartAmount().toFixed(2)}</span>
          </div>
          <div className="summary-total-line">
            <span>Estimated Tax</span>
            <span>₹0.00</span>
          </div>
          <div className="summary-total-line">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-grand-total">
            <strong>Total MRP (Incl. Taxes)</strong>
            <strong>₹{getTotalCartAmount().toFixed(2)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
