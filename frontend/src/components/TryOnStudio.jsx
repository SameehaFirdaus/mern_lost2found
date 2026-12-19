import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000';

export default function TryOnStudio({ selectedItem, onCreated }) {
  const [personImage, setPersonImage] = useState(null);
  const [itemImage, setItemImage] = useState(null);
  const [personPreview, setPersonPreview] = useState('');
  const [itemPreview, setItemPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [latestResult, setLatestResult] = useState(null);

  useEffect(() => {
    if (!personImage) {
      setPersonPreview('');
      return;
    }
    const url = URL.createObjectURL(personImage);
    setPersonPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [personImage]);

  useEffect(() => {
    if (!itemImage) {
      setItemPreview('');
      return;
    }
    const url = URL.createObjectURL(itemImage);
    setItemPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [itemImage]);

  useEffect(() => {
    if (selectedItem) {
      setLatestResult(selectedItem);
    }
  }, [selectedItem]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!personImage || !itemImage) {
      setError('Person photo aur item photo dono select karo.');
      return;
    }

    const formData = new FormData();
    formData.append('category', 'clothes');
    formData.append('itemName', 'Try-On Look');
    formData.append('personImage', personImage);
    formData.append('itemImage', itemImage);

    try {
      setLoading(true);
      const { data } = await axios.post(`${API_BASE}/api/tryon`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setLatestResult(data);
      if (data?.mode !== 'huggingface' && data?.hfError) {
        setError(`Fallback used: ${data.hfError}`);
      }
      if (onCreated) onCreated(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Try-on request failed.');
    } finally {
      setLoading(false);
    }
  };

  const activeRecord = latestResult;
  const displayPerson = activeRecord?.personImage
    ? `${API_BASE}${activeRecord.personImage}`
    : personPreview;
  const displayItem = activeRecord?.itemImage
    ? `${API_BASE}${activeRecord.itemImage}`
    : itemPreview;
  const displayOutput = activeRecord?.resultImage
    ? `${API_BASE}${activeRecord.resultImage}`
    : '';
  const isAiMode = activeRecord?.mode === 'huggingface';

  return (
    <section className="studio-card">
      <form onSubmit={handleSubmit} className="studio-form">
        <label>
          Person Photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              setLatestResult(null);
              setPersonImage(e.target.files?.[0] || null);
            }}
          />
        </label>

        <label>
          Item Photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              setLatestResult(null);
              setItemImage(e.target.files?.[0] || null);
            }}
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Generating...' : 'Run Try-On'}
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      <div className="trio-grid">
        <div className="trio-box">
          <span>Person</span>
          {displayPerson ? (
            <img src={displayPerson} alt="Person" />
          ) : (
            <div className="placeholder-box">No photo</div>
          )}
        </div>

        <div className="trio-box">
          <span>Item</span>
          {displayItem ? (
            <img src={displayItem} alt="Item" />
          ) : (
            <div className="placeholder-box">No item</div>
          )}
        </div>

        <div className="trio-box">
          <div className="output-head">
            <span>Output</span>
            {activeRecord && (
              <span className={`badge ${isAiMode ? 'badge-ai' : 'badge-fallback'}`}>
                {isAiMode ? 'AI Try-On' : 'Demo Fallback'}
              </span>
            )}
          </div>
          {loading ? (
            <div className="placeholder-box">Generating...</div>
          ) : displayOutput ? (
            <img src={displayOutput} alt="Try-On Output" />
          ) : (
            <div className="placeholder-box">Waiting</div>
          )}
        </div>
      </div>
    </section>
  );
}