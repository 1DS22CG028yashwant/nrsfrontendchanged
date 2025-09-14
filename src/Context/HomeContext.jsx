import React, { createContext, useEffect, useState } from "react";

export const HomeContext = createContext(null);

const HomeContextProvider = (props) => {
  const [all_product, setAll_Product] = useState([]);
  const [cartItems, setCartItems] = useState({});

  useEffect(() => {
    fetch("http://localhost:4000/allproducts")
      .then((res) => res.json())
      .then(async (data) => {
        setAll_Product(data || []);
        await initializeCart(data || []);
      })
      .catch((err) => {
        console.error("Failed to load products", err);
        initializeCart([]);
      });
  }, []);

  const initializeCart = async (products) => {
    const token = localStorage.getItem("auth-token");
    if (token) {
      await loadCartFromServer();
    } else {
      try {
        const raw = localStorage.getItem("guest-cart");
        if (raw) {
          const parsed = JSON.parse(raw);
          setCartItems(parsed || {});
          return;
        }
      } catch (e) {
        console.warn("Failed to parse guest cart from localStorage", e);
      }
      setCartItems({});
    }
  };

  const loadCartFromServer = async () => {
    try {
      const res = await fetch("http://localhost:4000/getcart", {
        method: "POST",
        headers: {
          "auth-token": localStorage.getItem("auth-token") || "",
          "Content-Type": "application/json",
        },
      });
      const cartResponse = await res.json();
      const transformed = {};
      if (cartResponse && typeof cartResponse === "object") {
        for (const pid in cartResponse) {
          const map = cartResponse[pid] || {};
          transformed[pid] = {};
          for (const w in map) {
            const q = Number(map[w]) || 0;
            if (q > 0) transformed[pid][w] = q;
          }
        }
      }
      setCartItems(transformed);
    } catch (err) {
      console.error("Failed to load cart from server", err);
      setCartItems({});
    }
  };

  const addToCart = ({ id, netWeight, quantity }) => {
    const key = String(id);
    setCartItems((prev) => {
      const prevProduct = prev[key] ? { ...prev[key] } : {};
      const prevQty = Number(prevProduct[netWeight] || 0);
      const nextQty = prevQty + Number(quantity || 1);
      const next = { ...prev, [key]: { ...prevProduct, [netWeight]: nextQty } };
      if (!localStorage.getItem("auth-token")) {
        try {
          localStorage.setItem("guest-cart", JSON.stringify(next));
        } catch (e) {
          console.warn("Failed saving guest cart", e);
        }
      }
      return next;
    });

    if (localStorage.getItem("auth-token")) {
      fetch("http://localhost:4000/addtocart", {
        method: "POST",
        headers: {
          "auth-token": localStorage.getItem("auth-token"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ item: id, netWeight, quantity }),
      })
        .then(() => loadCartFromServer())
        .catch((err) => {
          console.error("addToCart sync failed:", err);
        });
    }
  };

  // UPDATED removeFromCart: accepts removeAll flag; optimistic local removal for removeAll
  // replace your existing removeFromCart with this function
const removeFromCart = async ({ id, netWeight, removeAll = false }) => {
  const key = String(id);

  // optimistic local update for removeAll (remove the whole weight entry) OR decrement behavior
  setCartItems((prev) => {
    const prevProduct = prev[key] ? { ...prev[key] } : {};
    if (removeAll) {
      const updatedProduct = { ...prevProduct };
      delete updatedProduct[netWeight];
      const next = { ...prev };
      if (Object.keys(updatedProduct).length === 0) {
        delete next[key];
      } else {
        next[key] = updatedProduct;
      }
      if (!localStorage.getItem("auth-token")) {
        try { localStorage.setItem("guest-cart", JSON.stringify(next)); } catch (e) { console.warn(e); }
      }
      return next;
    }

    // fallback: decrement by 1
    const prevQty = Number(prevProduct[netWeight] || 0);
    const newQty = prevQty - 1;
    const updatedProduct = { ...prevProduct };
    if (newQty > 0) updatedProduct[netWeight] = newQty;
    else delete updatedProduct[netWeight];
    const next = { ...prev };
    if (Object.keys(updatedProduct).length === 0) delete next[key];
    else next[key] = updatedProduct;
    if (!localStorage.getItem("auth-token")) {
      try { localStorage.setItem("guest-cart", JSON.stringify(next)); } catch (e) { console.warn(e); }
    }
    return next;
  });

  // If not logged in, nothing else to do
  if (!localStorage.getItem("auth-token")) return;

  // Prepare candidate payload shapes that servers commonly expect.
  const numericId = (typeof id === "string" && /^\d+$/.test(id)) ? Number(id) : id;
  const payloadCandidates = [
    { item: numericId, id: numericId, netWeight, removeAll: !!removeAll },
    { productId: numericId, pid: numericId, weight: netWeight, removeAll: !!removeAll },
    { id: numericId, weight: netWeight, removeAll: !!removeAll },
    { item: numericId, netWeight, removeAll: !!removeAll },
    // also try sending id as string (some servers store productId as string)
    { item: String(id), id: String(id), netWeight, removeAll: !!removeAll },
    { productId: String(id), weight: netWeight, removeAll: !!removeAll }
  ];

  const url = "http://localhost:4000/removefromcart";
  const headers = {
    "auth-token": localStorage.getItem("auth-token"),
    "Content-Type": "application/json",
  };

  let lastErrorText = null;
  for (let i = 0; i < payloadCandidates.length; ++i) {
    const payload = payloadCandidates[i];
    try {
      console.log(`removeFromCart: trying payload #${i+1}`, payload);
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const text = await res.text().catch(() => null);
      // try parse JSON if possible
      let body = text;
      try { body = text ? JSON.parse(text) : text; } catch (e) { /* keep raw text */ }

      console.log(`removeFromCart: response #${i+1}`, res.status, body);

      if (res.ok) {
        // success: reload authoritative server cart and done
        await loadCartFromServer();
        return;
      } else {
        // keep the last error text for final reporting
        lastErrorText = typeof body === "string" ? body : JSON.stringify(body);
        // if server returned a specific "Nothing to remove" message, try next payload (maybe keys mismatched)
        // otherwise if it's a 4xx with some other message, we still try other payloads but will report at the end
        continue;
      }
    } catch (err) {
      console.error(`removeFromCart: network/error for payload #${i+1}`, err);
      lastErrorText = err.message || String(err);
      // continue to try other variants
      continue;
    }
  }

  // If we reach here, all candidate payloads failed. Make UI consistent by reloading server cart and show message.
  try { await loadCartFromServer(); } catch (e) { console.warn("reload failed", e); }
  console.warn("removeFromCart: all payloads failed. last server message:", lastErrorText);
  alert("Could not remove item from server: " + (lastErrorText || "unknown error"));
};


  const clearCart = async () => {
    setCartItems({});
    try {
      if (localStorage.getItem("auth-token")) {
        await fetch("http://localhost:4000/clearcart", {
          method: "POST",
          headers: {
            "auth-token": localStorage.getItem("auth-token"),
            "Content-Type": "application/json",
          },
        });
        await loadCartFromServer();
      } else {
        localStorage.removeItem("guest-cart");
      }
    } catch (err) {
      console.error("Error clearing cart:", err);
    }
  };

  const logoutUser = () => {
    localStorage.removeItem("auth-token");
    setCartItems({});
    localStorage.removeItem("guest-cart");
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const productId in cartItems) {
      const productCart = cartItems[productId] || {};
      for (const netWeight in productCart) {
        const qty = Number(productCart[netWeight] || 0);
        if (qty > 0) {
          const product = all_product.find(
            (p) => String(p.id) === String(productId) || String(p._id) === String(productId)
          );
          if (product) {
            totalAmount += (Number(product.new_price) || 0) * qty;
          }
        }
      }
    }
    return totalAmount;
  };

  const getTotalCartItems = () => {
    let totalItem = 0;
    for (const productId in cartItems) {
      const productCart = cartItems[productId] || {};
      for (const netWeight in productCart) {
        const qty = Number(productCart[netWeight] || 0);
        if (qty > 0) totalItem += qty;
      }
    }
    return totalItem;
  };

  const contextValue = {
    all_product,
    cartItems,
    addToCart,
    removeFromCart,
    getTotalCartAmount,
    getTotalCartItems,
    logoutUser,
    clearCart,
    loadCartFromServer,
  };

  return <HomeContext.Provider value={contextValue}>{props.children}</HomeContext.Provider>;
};

export default HomeContextProvider;
