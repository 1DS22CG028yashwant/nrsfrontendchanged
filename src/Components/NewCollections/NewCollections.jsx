import React, { useEffect, useState, useRef, useCallback } from 'react';
import './NewCollections.css';
import Items from '../Items/Items';

export const NewCollections = () => {
  const [new_collection, setNew_Collection] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Sweets');

  // Refs
  const viewportRef = useRef(null);     // .carousel-wrapper (visible area)
  const scrollRef = useRef(null);       // .scroll-container (scrollable track)
  const slideWidthRef = useRef(260);    // computed slide width in px (fallback)
  const gapRef = useRef(24);            // must match .scroll-container gap in your CSS (24)

  // to force re-render when slideWidth changes
  const [slideWidth, setSlideWidth] = useState(260);

  useEffect(() => {
    fetch('http://localhost:4000/newcollections')
      .then((response) => response.json())
      .then((data) => setNew_Collection(data))
      .catch((err) => console.error('❌ Failed to fetch new collections:', err));
  }, []);

  const filteredItems = new_collection.filter(
    (item) => item.category?.toLowerCase() === selectedCategory.toLowerCase()
  );

  // --- compute width so exactly 5 items fit within viewport's inner width ---
  const computeSlideWidth = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const visiblePaddingLeft = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
    const visiblePaddingRight = parseFloat(getComputedStyle(viewport).paddingRight) || 0;

    // containerInnerWidth is the width available for cards
    const containerInnerWidth = viewport.clientWidth - visiblePaddingLeft - visiblePaddingRight;

    const visibleCount = 5;            // exactly 5 cards visible
    const gap = gapRef.current || 24;  // must match your CSS .scroll-container gap
    const totalGaps = gap * (visibleCount - 1);

    let w = (containerInnerWidth - totalGaps) / visibleCount;

    // clamp to reasonable min/max so cards don't become tiny on very small screens
    const minW = 120;
    const maxW = 400;
    if (w < minW) w = minW;
    if (w > maxW) w = Math.min(maxW, containerInnerWidth); // ensure not bigger than container

    slideWidthRef.current = w;
    setSlideWidth(w);
  }, []);

  useEffect(() => {
    computeSlideWidth();
    window.addEventListener('resize', computeSlideWidth);
    return () => window.removeEventListener('resize', computeSlideWidth);
  }, [computeSlideWidth]);

  // recompute when category changes (content/layout)
  useEffect(() => {
    // small delay to let layout settle (images etc.)
    const t = setTimeout(() => computeSlideWidth(), 80);
    return () => clearTimeout(t);
  }, [selectedCategory, computeSlideWidth, filteredItems.length]);

  // --- Desktop drag-to-scroll and mobile touch (minimal, natural) ---
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    const onMouseDown = (e) => {
      isDown = true;
      startX = e.clientX;
      startScrollLeft = el.scrollLeft;
      el.classList.add('active-drag');
      // avoid selecting text while dragging
      document.body.style.userSelect = 'none';
    };

    const onMouseMove = (e) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      el.scrollLeft = startScrollLeft - dx;
    };

    const onMouseUp = () => {
      if (!isDown) return;
      isDown = false;
      el.classList.remove('active-drag');
      document.body.style.userSelect = '';
    };

    // Touch handlers (native scroll handles momentum; we just ensure UX)
    let touchStartX = 0;
    let touchStartScroll = 0;
    const onTouchStart = (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartScroll = el.scrollLeft;
    };
    const onTouchMove = (e) => {
      const dx = e.touches[0].clientX - touchStartX;
      // small translation so finger drag direction matches content movement
      el.scrollLeft = touchStartScroll - dx;
    };

    // Wheel to horizontal conversion (nice for trackpads)
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });

    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);

      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);

      el.removeEventListener('wheel', onWheel);
      document.body.style.userSelect = '';
    };
  }, [filteredItems.length]); // rebind when items change

  // Arrow controls (use your .arrow-button classes)
  const scrollByPages = (dir = 1) => {
    const el = scrollRef.current;
    if (!el) return;
    // amount to scroll: 5 slides (one full view), minus small overlap so snap works nicely
    const amount = (slideWidthRef.current + gapRef.current) * 5;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  return (
    <div className="newcollections" style={{ alignItems: 'stretch' }}>
      <h1>Our Bestsellers</h1>

      <div className="category-tabs" role="tablist" aria-label="Categories">
        {['Sweets', 'Snacks', 'Bakery'].map((cat) => (
          <button
            key={cat}
            className={selectedCategory === cat ? 'active' : ''}
            onClick={() => setSelectedCategory(cat)}
            role="tab"
            aria-selected={selectedCategory === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="carousel-wrapper" ref={viewportRef}>
        {/* left arrow (hidden on small screens via your CSS) */}
        <button
          className="arrow-button arrow-left"
          onClick={() => scrollByPages(-1)}
          aria-label="Scroll left"
        >
          ‹
        </button>

        <div className="collections-outer">
          {/* keep your scroll-container class name so existing CSS applies */}
          <div
            className="scroll-container collections-inner"
            ref={scrollRef}
            // allow keyboard focus & left/right arrows to scroll
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') scrollByPages(-1);
              if (e.key === 'ArrowRight') scrollByPages(1);
            }}
          >
            {filteredItems.length === 0 ? (
              <div className="collection-slide" style={{ width: `${slideWidth}px` }}>
                <div style={{ padding: 20, color: '#e94b4b' }}>No items in this category</div>
              </div>
            ) : (
              filteredItems.map((item, i) => (
                <div
                  key={item.id || i}
                  className="collection-slide"
                  style={{
                    width: `${slideWidth}px`,
                    // keep existing hover behavior intact
                  }}
                >
                  <Items
                    id={item.id}
                    name={item.name}
                    image={item.image}
                    images={item.images}
                    new_price={item.new_price}
                    old_price={item.old_price}
                  />
                </div>
              ))
            )}
          </div>
        </div>

        <button
          className="arrow-button arrow-right"
          onClick={() => scrollByPages(1)}
          aria-label="Scroll right"
        >
          ›
        </button>
      </div>
    </div>
  );
};

export default NewCollections;
