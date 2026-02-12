import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDepartment, updateDepartment, deleteDepartment } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function DepartmentView() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [dept, setDept] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [entryForm, setEntryForm] = useState({ label: '', amount: '', description: '' });
  const [error, setError] = useState('');

  const isManager = user?.role === 'manager';

  useEffect(() => {
    fetchDept();
  }, [id]);

  const fetchDept = async () => {
    try {
      const res = await getDepartment(id);
      setDept(res.data);
    } catch (err) {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    try {
      await updateDepartment(id, {
        newEntry: {
          label: entryForm.label,
          amount: parseFloat(entryForm.amount) || 0,
          description: entryForm.description,
        },
      });
      setEntryForm({ label: '', amount: '', description: '' });
      setShowAdd(false);
      fetchDept();
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

  const handleDeleteEntry = async (entryIndex) => {
    if (!window.confirm(t('department.confirm_delete_entry'))) return;
    try {
      const newEntries = dept.entries.filter((_, i) => i !== entryIndex);
      await updateDepartment(id, { entries: newEntries });
      fetchDept();
    } catch (err) {
      setError(t('common.error'));
    }
  };

  const handleDeleteDept = async () => {
    if (!window.confirm(t('company.confirm_delete_dept'))) return;
    try {
      await deleteDepartment(id);
      navigate(`/company/${dept.company}`);
    } catch (err) {
      setError(t('common.error'));
    }
  };

  const totalAmount = dept?.entries?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;

  if (loading) return <div className="spinner" />;

  return (
    <div className="page-container">
      <div className="page-header">
        <button
          className="btn btn-secondary"
          style={{ marginBottom: '1rem', fontSize: '0.85rem' }}
          onClick={() => navigate(-1)}
        >
          ← {t('common.back')}
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>{dept?.name}</h1>
            <p>
              <span className={`dept-type ${dept?.type}`} style={{ marginRight: '0.5rem' }}>
                {dept?.type}
              </span>
              {dept?.description}
            </p>
          </div>
          {isManager && (
            <button className="btn btn-danger" onClick={handleDeleteDept}>
              {t('common.delete')}
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats */}
      <div className="stats-row">
        <div className="card stat-card">
          <div className="stat-value">{dept?.entries?.length || 0}</div>
          <div className="stat-label">{t('department.total_entries')}</div>
        </div>
        {(dept?.type === 'earnings' || dept?.type === 'expenses' || dept?.type === 'funds') && (
          <div className="card stat-card">
            <div className="stat-value">${totalAmount.toLocaleString()}</div>
            <div className="stat-label">{t('department.total_amount')}</div>
          </div>
        )}
      </div>

      {/* Entries */}
      <div className="section-header">
        <h2>{t('department.entries')}</h2>
        {isManager && (
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            + {t('department.add_entry')}
          </button>
        )}
      </div>

      {!dept?.entries?.length ? (
        <div className="empty-state">
          <div className="icon">📋</div>
          <p>{t('department.no_entries')}</p>
          {isManager && <p style={{ fontSize: '0.85rem' }}>{t('department.add_first_entry')}</p>}
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>{t('department.label')}</th>
                <th>{t('department.amount')}</th>
                <th>{t('department.description')}</th>
                <th>{t('department.date')}</th>
                {isManager && <th>{t('common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {dept.entries.map((entry, index) => (
                <tr key={entry._id || index}>
                  <td style={{ fontWeight: 600 }}>{entry.label}</td>
                  <td>
                    {entry.amount !== undefined ? (
                      <span style={{ color: dept.type === 'expenses' ? 'var(--danger)' : 'var(--success)' }}>
                        ${entry.amount.toLocaleString()}
                      </span>
                    ) : '—'}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{entry.description || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {entry.date ? new Date(entry.date).toLocaleDateString() : '—'}
                  </td>
                  {isManager && (
                    <td>
                      <button
                        className="btn btn-danger"
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                        onClick={() => handleDeleteEntry(index)}
                      >
                        {t('common.delete')}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Entry Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal">
            <h3>{t('department.add_entry')}</h3>
            <form onSubmit={handleAddEntry}>
              <div className="form-group">
                <label>{t('department.label')}</label>
                <input
                  type="text"
                  placeholder={t('department.entry_name_placeholder')}
                  value={entryForm.label}
                  onChange={(e) => setEntryForm({ ...entryForm, label: e.target.value })}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>{t('department.amount')}</label>
                <input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  value={entryForm.amount}
                  onChange={(e) => setEntryForm({ ...entryForm, amount: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>{t('department.description')}</label>
                <input
                  type="text"
                  placeholder={t('department.optional_description_placeholder')}
                  value={entryForm.description}
                  onChange={(e) => setEntryForm({ ...entryForm, description: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>
                  {t('common.cancel')}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t('common.add_entry')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
