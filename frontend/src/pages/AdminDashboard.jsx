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
export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSantaForModal, setSelectedSantaForModal] = useState(null);
  const [selectedEmployeeForWishes, setSelectedEmployeeForWishes] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Filter state: 'all', 'unassigned', 'assigned', 'submitted', 'pending'
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminApi.getDashboard();
      setDashboardData(data);
    } catch (err) {
      setError(err.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssignModal = (employee) => {
    setSelectedSantaForModal(employee);
  };

  const handleRemoveAssignment = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove the Secret Santa assignment for "${employee.name}"? ${employee.recipientName ? `Their recipient (${employee.recipientName}) will become available again.` : ''
      }`
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      await adminApi.removeAssignment(employee.id);
      setToast(`Secret Santa assignment for ${employee.name} removed! 🎄`);
      setTimeout(() => setToast(''), 3500);
      loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to remove assignment.');
      setLoading(false);
    }
  };

  const handleAssignedSuccess = () => {
    setToast('Secret Santa match updated successfully! 🎁');
    setTimeout(() => setToast(''), 3500);
    loadDashboard();
  };

  const employees = dashboardData?.employees || [];

  const counts = useMemo(() => {
    const total = employees.length;
    const assigned = employees.filter((e) => e.assigned).length;
    const unassigned = total - assigned;
    const submitted = employees.filter((e) => e.status === 'Submitted').length;
    const pending = total - submitted;
    return { total, assigned, unassigned, submitted, pending };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    if (activeFilter === 'unassigned') {
      return employees.filter((e) => !e.assigned);
    }
    if (activeFilter === 'assigned') {
      return employees.filter((e) => e.assigned);
    }
    if (activeFilter === 'submitted') {
      return employees.filter((e) => e.status === 'Submitted');
    }
    if (activeFilter === 'pending') {
      return employees.filter((e) => e.status === 'Pending');
    }
    return employees;
  }, [employees, activeFilter]);

  return (
    <>
      <Navbar />

      <main className="page-container">
        {toast && (
          <div className="rath-toast-pill">
            <span style={{ fontSize: '1.2rem' }}>✨</span>
            <span>{toast}</span>
          </div>
        )}

        {/* Admin Rath Hero Banner */}
        <div className="festive-card rath-banner-card">
          <div className="rath-banner-left">
            <div className="pill-badge-gold">
              <span>👑 Administrator Portal</span>
            </div>
            <h2 className="festive-heading" style={{ fontSize: '2.1rem', margin: '8px 0 6px' }}>
              Secret Santa Control Center 🛷
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '0.98rem', maxWidth: '480px', margin: 0, lineHeight: 1.6 }}>
              Pair office employees for the Secret Santa exchange. Santa's Rath will manage deliveries while keeping all pairs strictly confidential.
            </p>
          </div>

          <div className="rath-banner-right">
            <SantaRath mode="hero" width={320} />
          </div>
        </div>

        {error && (
          <div className="rath-error-card">
            🎅 {error}
          </div>
        )}

        {/* 5 Stats Cards Row */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="stat-card" style={{ borderTop: '4px solid #38bdf8' }}>
            <div className="stat-title">Total Employees</div>
            <div className="stat-value" style={{ color: '#38bdf8' }}>{counts.total}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #ef4444', background: counts.unassigned > 0 ? 'rgba(239, 68, 68, 0.18)' : undefined }}>
            <div className="stat-title" style={{ color: '#fca5a5', fontWeight: 600 }}>🔔 Haven't Assigned</div>
            <div className="stat-value red">{counts.unassigned}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #22c55e' }}>
            <div className="stat-title">Santas Assigned</div>
            <div className="stat-value green">{counts.assigned}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #22c55e' }}>
            <div className="stat-title">Wishlists Submitted</div>
            <div className="stat-value green">{counts.submitted}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #fbbf24' }}>
            <div className="stat-title">Wishlists Pending</div>
            <div className="stat-value" style={{ color: '#fbbf24' }}>{counts.pending}</div>
          </div>
        </div>

        {/* Employee List Section with Filter Buttons */}
        <section className="festive-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
            <div>
              <h3 className="festive-heading" style={{ fontSize: '1.45rem', margin: 0 }}>
                Office Employee Registry
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
                Select an employee as Santa to assign their secret recipient
              </p>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
              >
                All ({counts.total})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('unassigned')}
                className={`filter-tab ${activeFilter === 'unassigned' ? 'active alert' : ''}`}
              >
                🔔 Haven't Assigned ({counts.unassigned})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('assigned')}
                className={`filter-tab ${activeFilter === 'assigned' ? 'active' : ''}`}
              >
                ✓ Assigned ({counts.assigned})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('submitted')}
                className={`filter-tab ${activeFilter === 'submitted' ? 'active' : ''}`}
              >
                Submitted ({counts.submitted})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('pending')}
                className={`filter-tab ${activeFilter === 'pending' ? 'active' : ''}`}
              >
                Pending ({counts.pending})
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="candy-spinner" />
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="empty-sub-box" style={{ padding: '36px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>❄️</div>
              <p style={{ fontWeight: 600, color: '#fef08a' }}>
                {activeFilter === 'unassigned'
                  ? 'All employees have been assigned a Secret Santa! 🎉'
                  : 'No employees match the selected filter.'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>#</th>
                    <th>Employee Name</th>
                    <th>Wishlist Status</th>
                    <th style={{ textAlign: 'center' }}>Wishes</th>
                    <th>Secret Santa Status</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp, idx) => (
                    <tr key={emp.id}>
                      <td style={{ color: '#94a3b8' }}>{idx + 1}</td>
                      <td style={{ fontWeight: 600, color: '#f8fafc' }}>
                        🎁 {emp.name}{emp.email ? ` (${emp.email})` : ''}
                      </td>
                      <td>
                        {emp.status === 'Submitted' ? (
                          <span className="chip chip-submitted">Submitted</span>
                        ) : (
                          <span className="chip chip-pending">Pending</span>
                        )}
                      </td>
                      {/* ── Wishes Column ── */}
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedEmployeeForWishes(emp)}
                          className="btn-festive"
                          style={{
                            padding: '5px 14px',
                            fontSize: '0.82rem',
                            background: 'rgba(56,189,248,0.15)',
                            border: '1px solid rgba(56,189,248,0.4)',
                            color: '#38bdf8',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                          title={`View ${emp.name}'s wishlist`}
                        >
                          👁️ View Wishes
                        </button>
                      </td>
                      <td>
                        {emp.assigned ? (
                          <span className="chip chip-assigned">Assigned</span>
                        ) : (
                          <span className="chip chip-unassigned">Not Assigned</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {emp.assigned ? (
                          <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => handleOpenAssignModal(emp)}
                              className="btn-festive btn-outline-gold"
                              style={{ padding: '6px 12px', fontSize: '0.84rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                              title={`Click to change Secret Santa recipient for ${emp.name}`}
                            >
                              <span>🎁 {emp.recipientName || 'Assigned'}</span>
                              <span style={{ fontSize: '0.78rem', opacity: 0.85 }}>✏️</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenAssignModal(emp)}
                            className="btn-festive btn-red btn-glow"
                            style={{ padding: '7px 18px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
                          >
                            <span>🛷 Secret Santa</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <FestiveFooter />
      </main>

      {/* Assign Santa Modal */}
      <AssignSantaModal
        isOpen={Boolean(selectedSantaForModal)}
        onClose={() => setSelectedSantaForModal(null)}
        employee={selectedSantaForModal}
        onAssigned={handleAssignedSuccess}
      />

      {/* Wishes Modal */}
      <WishesModal
        employee={selectedEmployeeForWishes}
        onClose={() => setSelectedEmployeeForWishes(null)}
      />
    </>
  );
}

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSantaForModal, setSelectedSantaForModal] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Filter state: 'all', 'unassigned', 'assigned', 'submitted', 'pending'
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminApi.getDashboard();
      setDashboardData(data);
    } catch (err) {
      setError(err.message || 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssignModal = (employee) => {
    setSelectedSantaForModal(employee);
  };

  const handleRemoveAssignment = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove the Secret Santa assignment for "${employee.name}"? ${employee.recipientName ? `Their recipient (${employee.recipientName}) will become available again.` : ''
      }`
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      await adminApi.removeAssignment(employee.id);
      setToast(`Secret Santa assignment for ${employee.name} removed! 🎄`);
      setTimeout(() => setToast(''), 3500);
      loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to remove assignment.');
      setLoading(false);
    }
  };

  const handleAssignedSuccess = () => {
    setToast('Secret Santa match updated successfully! 🎁');
    setTimeout(() => setToast(''), 3500);
    loadDashboard();
  };

  const employees = dashboardData?.employees || [];

  const counts = useMemo(() => {
    const total = employees.length;
    const assigned = employees.filter((e) => e.assigned).length;
    const unassigned = total - assigned;
    const submitted = employees.filter((e) => e.status === 'Submitted').length;
    const pending = total - submitted;
    return { total, assigned, unassigned, submitted, pending };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    if (activeFilter === 'unassigned') {
      return employees.filter((e) => !e.assigned);
    }
    if (activeFilter === 'assigned') {
      return employees.filter((e) => e.assigned);
    }
    if (activeFilter === 'submitted') {
      return employees.filter((e) => e.status === 'Submitted');
    }
    if (activeFilter === 'pending') {
      return employees.filter((e) => e.status === 'Pending');
    }
    return employees;
  }, [employees, activeFilter]);

  return (
    <>
      <Navbar />

      <main className="page-container">
        {toast && (
          <div className="rath-toast-pill">
            <span style={{ fontSize: '1.2rem' }}>✨</span>
            <span>{toast}</span>
          </div>
        )}

        {/* Admin Rath Hero Banner */}
        <div className="festive-card rath-banner-card">
          <div className="rath-banner-left">
            <div className="pill-badge-gold">
              <span>👑 Administrator Portal</span>
            </div>
            <h2 className="festive-heading" style={{ fontSize: '2.1rem', margin: '8px 0 6px' }}>
              Secret Santa Control Center 🛷
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '0.98rem', maxWidth: '480px', margin: 0, lineHeight: 1.6 }}>
              Pair office employees for the Secret Santa exchange. Santa's Rath will manage deliveries while keeping all pairs strictly confidential.
            </p>
          </div>

          <div className="rath-banner-right">
            <SantaRath mode="hero" width={320} />
          </div>
        </div>

        {error && (
          <div className="rath-error-card">
            🎅 {error}
          </div>
        )}

        {/* 5 Stats Cards Row */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
          <div className="stat-card" style={{ borderTop: '4px solid #38bdf8' }}>
            <div className="stat-title">Total Employees</div>
            <div className="stat-value" style={{ color: '#38bdf8' }}>{counts.total}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #ef4444', background: counts.unassigned > 0 ? 'rgba(239, 68, 68, 0.18)' : undefined }}>
            <div className="stat-title" style={{ color: '#fca5a5', fontWeight: 600 }}>🔔 Haven’t Assigned</div>
            <div className="stat-value red">{counts.unassigned}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #22c55e' }}>
            <div className="stat-title">Santas Assigned</div>
            <div className="stat-value green">{counts.assigned}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #22c55e' }}>
            <div className="stat-title">Wishlists Submitted</div>
            <div className="stat-value green">{counts.submitted}</div>
          </div>
          <div className="stat-card" style={{ borderTop: '4px solid #fbbf24' }}>
            <div className="stat-title">Wishlists Pending</div>
            <div className="stat-value" style={{ color: '#fbbf24' }}>{counts.pending}</div>
          </div>
        </div>

        {/* Employee List Section with Filter Buttons */}
        <section className="festive-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
            <div>
              <h3 className="festive-heading" style={{ fontSize: '1.45rem', margin: 0 }}>
                Office Employee Registry
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.88rem', margin: '4px 0 0' }}>
                Select an employee as Santa to assign their secret recipient
              </p>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
              >
                All ({counts.total})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('unassigned')}
                className={`filter-tab ${activeFilter === 'unassigned' ? 'active alert' : ''}`}
              >
                🔔 Haven't Assigned ({counts.unassigned})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('assigned')}
                className={`filter-tab ${activeFilter === 'assigned' ? 'active' : ''}`}
              >
                ✓ Assigned ({counts.assigned})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('submitted')}
                className={`filter-tab ${activeFilter === 'submitted' ? 'active' : ''}`}
              >
                Submitted ({counts.submitted})
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter('pending')}
                className={`filter-tab ${activeFilter === 'pending' ? 'active' : ''}`}
              >
                Pending ({counts.pending})
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div className="candy-spinner" />
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="empty-sub-box" style={{ padding: '36px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>❄️</div>
              <p style={{ fontWeight: 600, color: '#fef08a' }}>
                {activeFilter === 'unassigned'
                  ? 'All employees have been assigned a Secret Santa! 🎉'
                  : 'No employees match the selected filter.'}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>#</th>
                    <th>Employee Name</th>
                    <th>Wishlist Status</th>
                    <th>Secret Santa Status</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp, idx) => (
                    <tr key={emp.id}>
                      <td style={{ color: '#94a3b8' }}>{idx + 1}</td>
                      <td style={{ fontWeight: 600, color: '#f8fafc' }}>
                        🎁 {emp.name}{emp.email ? ` (${emp.email})` : ''}
                      </td>
                      <td>
                        {emp.status === 'Submitted' ? (
                          <span className="chip chip-submitted">Submitted</span>
                        ) : (
                          <span className="chip chip-pending">Pending</span>
                        )}
                      </td>
                      <td>
                        {emp.assigned ? (
                          <span className="chip chip-assigned">Assigned</span>
                        ) : (
                          <span className="chip chip-unassigned">Not Assigned</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {emp.assigned ? (
                          <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => handleOpenAssignModal(emp)}
                              className="btn-festive btn-outline-gold"
                              style={{ padding: '6px 12px', fontSize: '0.84rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                              title={`Click to change Secret Santa recipient for ${emp.name}`}
                            >
                              <span>🎁 {emp.recipientName || 'Assigned'}</span>
                              <span style={{ fontSize: '0.78rem', opacity: 0.85 }}>✏️</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenAssignModal(emp)}
                            className="btn-festive btn-red btn-glow"
                            style={{ padding: '7px 18px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
                          >
                            <span>🛷 Secret Santa</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <FestiveFooter />
      </main>

      {/* Manual Selection Modal */}
      <AssignSantaModal
        isOpen={Boolean(selectedSantaForModal)}
        onClose={() => setSelectedSantaForModal(null)}
        employee={selectedSantaForModal}
        onAssigned={handleAssignedSuccess}
      />
    </>
  );
}
