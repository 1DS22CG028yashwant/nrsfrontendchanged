import React, { useContext, useState, useRef } from "react";
import "./ProductDisplay.css";
import { HomeContext } from "../../Context/HomeContext";
import { useNavigate } from "react-router-dom";

export const ProductDisplay = ({ product }) => {
  const { addToCart } = useContext(HomeContext);
  const [selectedWeight, setSelectedWeight] = useState("1000 gms");
  const [quantity, setQuantity] = useState(1);
  const mainImgRef = useRef(null);
  const zoomLensRef = useRef(null);
  const [showLens, setShowLens] = useState(false);
  const [lensPosition, setLensPosition] = useState({ x: 0, y: 0 });

  const navigate = useNavigate();

  const images =
    Array.isArray(product?.images) && product.images.length > 0
      ? product.images
      : product?.image
      ? [product.image]
      : [];

  const [mainImage, setMainImage] = useState(images.length > 0 ? images[0] : "");

  if (!product) return <div>Product not found.</div>;

  const handleWeightChange = (e) => setSelectedWeight(e.target.value);
  const incrementQty = () => setQuantity((prev) => prev + 1);
  const decrementQty = () => quantity > 1 && setQuantity((prev) => prev - 1);

  const getPriceByWeight = (weight) => {
    const basePrice = parseFloat(product.new_price);
    switch (weight) {
      case "250 gms":
        return (basePrice * 0.25).toFixed(0);
      case "500 gms":
        return (basePrice * 0.5).toFixed(0);
      case "750 gms":
        return (basePrice * 0.75).toFixed(0);
      case "1000 gms":
      default:
        return basePrice.toFixed(0);
    }
  };

  const displayPrice = getPriceByWeight(selectedWeight);

  const handleMouseMove = (e) => {
    const rect = mainImgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLensPosition({ x, y });
    setShowLens(true);
  };

  const handleMouseLeave = () => setShowLens(false);

  const handleBuyNow = () => {
    navigate(`/checkout/${product._id ?? product.id}`);
  };

  // ✅ Out-of-stock detection synced with admin ListProduct + backend
  const isOutOfStock = (() => {
    if (!product) return true;

    // authoritative field set by backend /toggle-stock route
    if (product.out_of_stock === true) return true;

    // fallbacks
    if (product.available === false) return true;
    if (product.inStock === false) return true;
    if (product.isAvailable === false) return true;

    const numericKeys = [
      "stock",
      "qty",
      "quantity",
      "quantityAvailable",
      "availableQty",
      "count",
    ];
    for (const k of numericKeys) {
      if (product[k] !== undefined && product[k] !== null) {
        const n = Number(product[k]);
        if (!Number.isNaN(n)) return n <= 0;
      }
    }

    if (
      typeof product.status === "string" &&
      product.status.toLowerCase().includes("out")
    )
      return true;

    return false;
  })();

  return (
    <div className="productdisplay">
      <div className="productdisplay-left">
        <div className="productdisplay-img-list">
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Thumbnail ${idx + 1}`}
              className={`thumbnail ${mainImage === img ? "selected" : ""}`}
              onClick={() => setMainImage(img)}
            />
          ))}
        </div>

        <div
          className="productdisplay-main-img"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <img ref={mainImgRef} src={mainImage} alt={product.name} />

          {showLens && (
            <div
              className="zoom-lens"
              style={{
                top: lensPosition.y - 50,
                left: lensPosition.x - 50,
                backgroundImage: `url(${mainImage})`,
                backgroundPosition: `-${lensPosition.x * 2}px -${lensPosition.y * 2}px`,
                backgroundSize: "200% 200%",
              }}
              ref={zoomLensRef}
            />
          )}
        </div>
      </div>

      <div className="productdisplay-right">
        <h1>{product.name}</h1>
        <div className="productdisplay-right-price-new">₹{displayPrice}</div>

        {product.description && (
          <p className="productdisplay-description">{product.description}</p>
        )}

        <div className="productdisplay-right-options">
          <div className="netweight-box">
            <div className="label-text">Net Weight</div>
            <select value={selectedWeight} onChange={handleWeightChange}>
              <option>250 gms</option>
              <option>500 gms</option>
              <option>750 gms</option>
              <option>1000 gms</option>
            </select>
          </div>

          <div className="quantity-box">
            <div className="label-text">Quantity</div>
            <div className="quantity-controls">
              <span onClick={decrementQty} className="quantity-sign">
                −
              </span>
              <span className="quantity-number">{quantity}</span>
              <span onClick={incrementQty} className="quantity-sign">
                +
              </span>
            </div>
          </div>
        </div>

        {/* ✅ Conditional Add to Cart */}
        {isOutOfStock ? (
          <button
            className="add-to-cart-button out-of-stock"
            disabled
            title="This product is currently out of stock"
            style={{ cursor: "not-allowed", opacity: 0.6 }}
          >
            ⚠️ Out of stock
          </button>
        ) : (
          <button
            className="add-to-cart-button"
            onClick={() => {
              const token = localStorage.getItem("auth-token");
              if (!token) {
                alert("Please login to add items to cart!");
                navigate("/login");
                return;
              }

              addToCart({
                id: product._id ?? product.id,
                netWeight: selectedWeight,
                quantity: quantity,
              });
            }}
          >
            🛒 Add to Cart
          </button>
        )}

        <div className="productdisplay-right-category">
          <span>Category :</span> {product.category}
        </div>
      </div>
    </div>
  );
};
