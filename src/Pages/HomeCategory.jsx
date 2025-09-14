import React, { useContext, useEffect, useMemo, useState } from "react";
import "./CSS/HomeCategory.css";
import { HomeContext } from "../Context/HomeContext";
import Items from "../Components/Items/Items";

export const HomeCategory = (props) => {
  const { all_product } = useContext(HomeContext);

  // UI state
  const [sortOption, setSortOption] = useState("default");
  const [visibleCount, setVisibleCount] = useState(12); // show 12 at a time
  const [listKey, setListKey] = useState(0); // force remount to re-run animations

  // Filter once
  const rawFiltered = Array.isArray(all_product)
    ? all_product.filter((item) => item.category === props.category)
    : [];

  // Sorting (memoized)
  const filteredProducts = useMemo(() => {
    const list = [...rawFiltered];
    switch (sortOption) {
      case "lowToHigh":
        return list.sort((a, b) => Number(a.new_price) - Number(b.new_price));
      case "highToLow":
        return list.sort((a, b) => Number(b.new_price) - Number(a.new_price));
      case "aToZ":
        return list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
      case "zToA":
        return list.sort((a, b) => String(b.name).localeCompare(String(a.name)));
      default:
        return list;
    }
  }, [rawFiltered, sortOption]);

  // Visible slice
  const visibleProducts = filteredProducts.slice(0, visibleCount);

  // Load more
  const loadMore = () => {
    setVisibleCount((prev) => Math.min(filteredProducts.length, prev + 12));
  };

  // When sort changes, reset visibleCount and bump listKey so items remount (and animate)
  useEffect(() => {
    setVisibleCount(12);
    // small delay ensures remount even if data same (gives a crisp animation)
    setListKey((k) => k + 1);
  }, [sortOption]);

  return (
    <div className="homecategory-wrapper">
      <div className="home-category">
        <img
          className="homecategory-banner"
          src={props.banner}
          alt={`${props.category} banner`}
        />

        <div className="pattern-wrapper">
          <div className="homecategory-indexSort">
            <p className="index-text">
              <span className="shown">
                Showing {Math.min(visibleCount, filteredProducts.length)}
              </span>{" "}
              out of <span className="total">{filteredProducts.length}</span>{" "}
              products
            </p>

            <div className="homecategory-sort">
              <label htmlFor="sort">Sort by</label>
              <select
                id="sort"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                aria-label="Sort products"
              >
                <option value="default">Default</option>
                <option value="lowToHigh">Price: Low → High</option>
                <option value="highToLow">Price: High → Low</option>
                <option value="aToZ">Name: A → Z</option>
                <option value="zToA">Name: Z → A</option>
              </select>
            </div>
          </div>

          {/* Products grid: the key forces remount on sort so entrance animation runs */}
          <div className="homecategory-products" key={listKey}>
            {visibleProducts.length ? (
              visibleProducts.map((item, i) => {
                // stagger by index: smaller delay for smoother effect
                const delay = `${i * 40}ms`; // 40ms step — tweak if you want faster/slower
                return (
                  <div
                    className="item-wrapper"
                    key={item.id ?? `${i}-${item.name}`}
                    style={{ animationDelay: delay }}
                    aria-hidden={false}
                  >
                    {/* Items component stays unchanged — we wrap it to animate */}
                    <Items
                      id={item.id}
                      name={item.name}
                      image={item.image}
                      images={item.images}
                      new_price={item.new_price}
                      old_price={item.old_price}
                    />
                  </div>
                );
              })
            ) : (
              <div className="no-products">No products in this category yet.</div>
            )}
          </div>

          <div className="homecategory-footer">
            {visibleCount < filteredProducts.length ? (
              <button
                className="homecategory-loadmore"
                onClick={loadMore}
                aria-label="Load more products"
              >
                <span className="crave">🍬 Crave More?</span>
                <span className="load-hint">
                  Load {Math.min(12, filteredProducts.length - visibleCount)}
                </span>
              </button>
            ) : (
              filteredProducts.length > 0 && (
                <div className="end-msg">You’ve reached the end 🎉</div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
