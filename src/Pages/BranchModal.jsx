import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import "./BranchModal.css";

const BranchModal = ({ branch, onClose }) => {
  const modalRef = useRef(null);
  const lastActiveElementRef = useRef(null);

  useEffect(() => {
    if (!branch) return;

    // save last focused element to restore when modal closes
    lastActiveElementRef.current = document.activeElement;

    // focus modal container (or first focusable inside)
    const focusable = modalRef.current?.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    (focusable || modalRef.current)?.focus();

    // prevent background scroll
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // close on Escape key
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
      // simple focus trap: keep focus inside modal
      if (e.key === "Tab") {
        const focusables = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      // restore focus
      try {
        lastActiveElementRef.current?.focus();
      } catch {}
    };
  }, [branch, onClose]);

  if (!branch) return null;

  const { image, name, address, mapUrl, gmapsLink } = branch;

  return (
    <div
      className="branch-modal-backdrop"
      onClick={onClose}
      role="presentation"
      aria-hidden="false"
    >
      <div
        className="branch-modal"
        role="dialog"
        aria-modal="true"
        aria-label={name || "Branch details"}
        ref={modalRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="close-btn"
          onClick={onClose}
          aria-label="Close branch details"
        >
          ×
        </button>

        <div className="branch-media">
          {image ? (
            // use loading="lazy" for perf
            <img src={image} alt={name || "Branch image"} loading="lazy" />
          ) : (
            <div className="image-fallback">No image available</div>
          )}
        </div>

        <div className="branch-body">
          <h2 className="branch-name">{name || "Branch"}</h2>

          {address ? <p className="branch-address">{address}</p> : null}

          {mapUrl ? (
            <div className="branch-map">
              <iframe
                src={mapUrl}
                title={`${name || "Branch"} location`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ) : null}

          {gmapsLink ? (
            <a
              href={gmapsLink}
              className="open-maps-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              📍 Open in Google Maps
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
};

BranchModal.propTypes = {
  branch: PropTypes.shape({
    image: PropTypes.string,
    name: PropTypes.string,
    address: PropTypes.string,
    mapUrl: PropTypes.string,
    gmapsLink: PropTypes.string,
  }),
  onClose: PropTypes.func.isRequired,
};

export default BranchModal;
