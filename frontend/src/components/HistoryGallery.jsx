const API_BASE = 'http://localhost:5000';

export default function HistoryGallery({ items, onSelect, onDelete }) {
  return (
    <section className="history-card">
      <div className="history-header">
        <h2>History</h2>
      </div>

      {items.length === 0 ? (
        <p className="muted">No records yet.</p>
      ) : (
        <div className="history-grid">
          {items.map((item) => (
            <article
              key={item._id}
              className="history-item"
              onClick={() => onSelect && onSelect(item)}
            >
              <div className="mini-pair">
                <img src={`${API_BASE}${item.personImage}`} alt="Person" />
                <img src={`${API_BASE}${item.itemImage}`} alt="Item" />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item._id);
                }}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}