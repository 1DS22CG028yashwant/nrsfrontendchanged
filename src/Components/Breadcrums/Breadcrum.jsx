import React from "react";
import { Link } from "react-router-dom";
import "./Breadcrum.css";

export const Breadcrum = ({ product }) => {
  // Default breadcrumb item
  const home = { name: "HOME", link: "/" };

  // Default category logic
  const validCategories = ["Sweets", "Snacks", "Bakery"];
  // If product exists and category is valid, use it; else default to "Sweets"
  const categoryName = product?.category && validCategories.includes(product.category)
    ? product.category
    : "Sweets";

  const category = { name: categoryName, link: `/${categoryName.toLowerCase()}` };

  // Product name
  const name = product?.name ? { name: product.name, link: null } : null;

  // Build breadcrumb array
  const items = [home, category];
  if (name) items.push(name);

  return (
    <nav className="breadcrum" aria-label="breadcrumb">
      {items.map((item, index) => (
        <span key={index} className="breadcrum-item">
          {item.link ? (
            <Link to={item.link}>{item.name}</Link>
          ) : (
            <span aria-current="page">{item.name}</span>
          )}
          {index < items.length - 1 && (
            <img
              src="/images/breadcrum_arrow.png"
              alt=">"
              className="breadcrum-separator"
            />
          )}
        </span>
      ))}
    </nav>
  );
};
