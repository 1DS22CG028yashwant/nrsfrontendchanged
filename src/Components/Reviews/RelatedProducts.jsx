// RelatedProducts.jsx
import React, { useEffect, useState, useCallback, useRef } from 'react';
import './RelatedProducts.css';
import Items from '../Items/Items';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000';

export function RelatedProducts({ category: categoryProp, currentProductId }) {
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

  const deriveCategoryFromProp = useCallback((prop) => {
    if (!prop) return null;
    if (typeof prop === 'string' && prop.trim()) return prop.trim();
    if (typeof prop === 'object') {
      const prod = prop;
      if (typeof prod.category === 'string' && prod.category.trim()) return prod.category.trim();
      if (prod.category && typeof prod.category.name === 'string' && prod.category.name.trim())
        return prod.category.name.trim();
      if (Array.isArray(prod.category) && prod.category.length) return String(prod.category[0]).trim();
      if (Array.isArray(prod.tags) && prod.tags.length) return String(prod.tags[0]).trim();
      if (typeof prod.primaryCategory === 'string' && prod.primaryCategory.trim())
        return prod.primaryCategory.trim();
    }
    return null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    (async () => {
      setLoading(true);
      setError(null);
      try {
        let category = deriveCategoryFromProp(categoryProp);
        if (!category) {
          if (!cancelled) {
            setRelated([]);
            setLoading(false);
          }
          return;
        }

        const url = `${API_BASE}/products/related?category=${encodeURIComponent(category)}${
          currentProductId ? `&excludeId=${encodeURIComponent(currentProductId)}` : ''
        }`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);

        const data = await res.json();
        const arr = Array.isArray(data) ? data : [];
        const normalized = arr
          .map((item) => {
            const id = item.id || (item._id ? String(item._id) : undefined);
            const image = item.image || (item.images?.length ? item.images[0] : undefined);
            return { ...item, id, image };
          })
          .filter((it) => it && it.id);

        const filtered = normalized.filter((it) => String(it.id) !== String(currentProductId));

        // shuffle + pick up to 8 (mobile may show 1-2 at a time)
        const shuffle = (a) => {
          const out = a.slice();
          for (let i = out.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [out[i], out[j]] = [out[j], out[i]];
          }
          return out;
        };
        const selected = shuffle(filtered).slice(0, 8);

        if (!cancelled) setRelated(selected);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to fetch related products');
          setRelated([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [categoryProp, currentProductId, deriveCategoryFromProp]);

  // --- Drag-to-scroll (desktop) + touch friendly
  useEffect(() => {
    const slider = scrollRef.current;
    if (!slider) return;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    const onPointerDown = (e) => {
      // support mouse and touch (pointer events)
      isDown = true;
      slider.classList.add('active-drag');
      startX = (e.pageX ?? e.touches?.[0]?.pageX) - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
      // pointer capture for consistent behavior
      if (e.target.setPointerCapture && e.pointerId) {
        try { e.target.setPointerCapture(e.pointerId); } catch {}
      }
    };

    const onPointerMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = (e.pageX ?? e.touches?.[0]?.pageX) - slider.offsetLeft;
      const walk = (x - startX) * 1.5; // speed factor
      slider.scrollLeft = scrollLeft - walk;
    };

    const onPointerUp = (e) => {
      isDown = false;
      slider.classList.remove('active-drag');
      try {
        if (e.target.releasePointerCapture && e.pointerId) {
          e.target.releasePointerCapture(e.pointerId);
        }
      } catch {}
    };

    // Use pointer events if available
    slider.addEventListener('pointerdown', onPointerDown, { passive: false });
    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);

    // fallback: touch events (older browsers)
    slider.addEventListener('touchstart', onPointerDown, { passive: true });
    slider.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    return () => {
      slider.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      slider.removeEventListener('touchstart', onPointerDown);
      slider.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);
    };
  }, [related]);

  return (
    <div className="relatedproducts">
      <h3 className="rp-heading">Related Products</h3>
      <hr className="rp-hr" />
      <div className="relatedproducts-scroll-wrapper">
        {loading ? (
          <div className="rp-placeholder">Loading related products...</div>
        ) : error ? (
          <div className="rp-error">Error: {error}</div>
        ) : related.length === 0 ? (
          <div className="rp-no">No related products found.</div>
        ) : (
          <div className="relatedproducts-row" ref={scrollRef} role="list" tabIndex={0} aria-label="Related products">
            {related.map((item) => (
              <div className="relatedproducts-cell" key={item.id} role="listitem">
                <Items
                  id={item.id}
                  name={item.name}
                  image={item.image}
                  images={item.images}
                  new_price={item.new_price}
                  old_price={item.old_price}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RelatedProducts;
