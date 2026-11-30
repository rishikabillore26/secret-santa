import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import FestiveFooter from '../components/FestiveFooter';
import SantaRath from '../components/SantaRath';
import AssignSantaModal from '../components/AssignSantaModal';
import { adminApi } from '../api/adminApi';

/* ── Wishes Modal ──────────────────────────────────────────── */
function WishesModal({ employee, onClose }) {
  const [wishes, setWishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!employee) return;
    setLoading(true);
    setError('');
    adminApi.getEmployeeWishes(employee.id)
      .then(data => setWishes(data || []))
      .catch(err => setError(err.message || 'Failed to load wishes.'))
      .finally(() => setLoading(false));
  }, [employee]);

  if (!employee) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: '620px', width: '95%' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h3 className="festive-heading" style={{ fontSize: '1.25rem', margin: 0 }}>
              🎁 {employee.name}'s Wishlist
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '4px 0 0' }}>
              {employee.email}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer', lineHeight: 1 }}
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '32px' }}>
            <div className="candy-spinner" />
          </div>
        ) : error ? (
          <div className="rath-error-card">🎅 {error}</div>
        ) : wishes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📭</div>
            <p style={{ color: '#fef08a', fontWeight: 600 }}>No wishes submitted yet.</p>
            <p style={{ color: '#94a3b8', fontSize: '0.86rem' }}>This employee hasn't added anything to their wishlist.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto' }}>
            {wishes.map((wish, idx) => (
              <div
                key={wish.id}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                {/* Item number + name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    background: 'rgba(251,191,36,0.2)',
                    color: '#fbbf24',
                    borderRadius: '50%',
                    width: '26px', height: '26px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '0.82rem', flexShrink: 0
                  }}>
                    {idx + 1}
                  </span>
                  <span style={{ fontWeight: 700, color: '#f8fafc', fontSize: '1rem' }}>
                    {wish.productName}
                  </span>
                  {wish.price && (
                    <span style={{ marginLeft: 'auto', color: '#86efac', fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
                      ₹{Number(wish.price).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>

                {/* Link */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '36px' }}>
                  <span style={{ color: '#64748b', fontSize: '0.78rem' }}>🔗 Link:</span>
                  {wish.productUrl ? (
                    <a
                      href={wish.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: '#38bdf8',
                        fontSize: '0.82rem',
                        textDecoration: 'underline',
                        wordBreak: 'break-all',
                        maxWidth: '360px',
                        display: 'inline-block'
                      }}
                      title={wish.productUrl}
                    >
                      {wish.productUrl.length > 50 ? wish.productUrl.substring(0, 50) + '…' : wish.productUrl}
                    </a>
                  ) : (
                    <span style={{ color: '#64748b', fontSize: '0.82rem', fontStyle: 'italic' }}>Not provided</span>
                  )}
                </div>

                {/* Note */}
                {wish.note && (
                  <div style={{ paddingLeft: '36px', fontSize: '0.82rem', color: '#cbd5e1', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '8px', marginTop: '2px' }}>
                    <span style={{ color: '#64748b' }}>📝 Note: </span>
                    {wish.note}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: '20px', textAlign: 'right' }}>
          <button onClick={onClose} className="btn-festive btn-outline-gold" style={{ padding: '8px 22px' }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Admin Dashboard ───────────────────────────────────────── */