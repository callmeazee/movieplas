import { useEffect } from 'react';

const TrailerModal = ({ isOpen, trailerKey, title, onClose }) => {
  useEffect(() => {
    const onEsc = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onEsc);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !trailerKey) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="trailer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title} Trailer</h3>
          <button type="button" className="btn-icon" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="trailer-frame-wrap">
          <iframe
            title={`${title} trailer`}
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default TrailerModal;
