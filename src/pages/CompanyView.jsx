import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCompany, getDepartments, createDepartment, deleteDepartment, getJoinRequests, handleJoinRequest } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function CompanyView() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: '', type: 'custom', description: '' });
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const isManager = user?.role === 'manager' && company?.manager?._id === user?._id;

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [companyRes, deptRes] = await Promise.all([
        getCompany(id),
        getDepartments(id),
      ]);
      setCompany(companyRes.data);
      setDepartments(deptRes.data);

      if (user?.role === 'manager' && companyRes.data.manager?._id === user?._id) {
        const requestsRes = await getJoinRequests(id);
        setJoinRequests(requestsRes.data);
      }
    } catch (err) {
      setError(t('company.error_load'));
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId, status) => {
    try {
      await handleJoinRequest(requestId, status);
      if (status === 'accepted') {
        await refreshUser();
      }
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      await createDepartment(deptForm);
      setShowCreate(false);
      setDeptForm({ name: '', type: 'custom', description: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

  const handleDeleteDept = async (deptId) => {
    if (!window.confirm(t('company.confirm_delete_dept'))) return;
    try {
      await deleteDepartment(deptId);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

  const copyInviteLink = () => {
    const link = `${window.location.origin}/join/${company.inviteCode}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTotalAmount = (dept) => {
    return dept.entries?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <h1>{company?.name}</h1>
        <p>
          {t('company.managed_by', { manager: `${company?.manager?.firstName} ${company?.manager?.lastName}` })}
          {' · '}
          {company?.employees?.length} {t('company.members', { count: company?.employees?.length })}
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Invite Link */}
      {isManager && (
        <div className="invite-box">
          <span style={{ fontSize: '1.2rem' }}>🔗</span>
          <input readOnly value={`${window.location.origin}/join/${company.inviteCode}`} />
          <button className="btn-copy" onClick={copyInviteLink}>
            {copied ? t('company.copied') : t('company.copy_link')}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="stats-row">
        <div className="card stat-card">
          <div className="stat-value">{company?.employees?.length || 0}</div>
          <div className="stat-label">{t('company.members')}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">{departments.length}</div>
          <div className="stat-label">{t('company.departments')}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">
            ${departments.filter(d => d.type === 'earnings').reduce((s, d) => s + getTotalAmount(d), 0).toLocaleString()}
          </div>
          <div className="stat-label">{t('company.total_earnings')}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-value">
            ${departments.filter(d => d.type === 'expenses').reduce((s, d) => s + getTotalAmount(d), 0).toLocaleString()}
          </div>
          <div className="stat-label">{t('company.total_expenses')}</div>
        </div>
      </div>

      {/* Join Requests */}
      {isManager && joinRequests.length > 0 && (
        <div style={{ marginBottom: '2.5rem' }}>
          <div className="section-header">
            <h2>{t('company.pending_requests')}</h2>
          </div>
          <div className="card-grid">
            {joinRequests.map((req) => (
              <div key={req._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{req.user?.firstName} {req.user?.lastName}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{req.user?.email}</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-primary" 
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                    onClick={() => handleRequestAction(req._id, 'accepted')}
                  >
                    {t('company.accept')}
                  </button>
                  <button 
                    className="btn btn-danger" 
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                    onClick={() => handleRequestAction(req._id, 'rejected')}
                  >
                    {t('company.reject')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Departments */}
      <div className="section-header">
        <h2>{t('company.departments')}</h2>
        {isManager && (
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            + {t('company.new_department')}
          </button>
        )}
      </div>

      {departments.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📂</div>
          <p>{t('company.no_departments')}</p>
          {isManager && <p style={{ fontSize: '0.85rem' }}>{t('company.create_first_department')}</p>}
        </div>
      ) : (
        <div className="card-grid">
          {departments.map((dept) => (
            <div key={dept._id} className="card dept-card" onClick={() => navigate(`/department/${dept._id}`)}>
              <span className={`dept-type ${dept.type}`}>{t(`department.type_${dept.type}`, { defaultValue: dept.type })}</span>
              <h3>{dept.name}</h3>
              {dept.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{dept.description}</p>}
              <div className="dept-entries">{dept.entries?.length || 0} {t('department.total_entries')}</div>
              {(dept.type === 'earnings' || dept.type === 'expenses' || dept.type === 'funds') && (
                <div className="dept-total">${getTotalAmount(dept).toLocaleString()}</div>
              )}
              {isManager && (
                <button
                  className="btn btn-danger"
                  style={{ marginTop: '0.75rem', fontSize: '0.8rem', padding: '0.35rem 0.7rem' }}
                  onClick={(e) => { e.stopPropagation(); handleDeleteDept(dept._id); }}
                >
                  {t('common.delete')}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Employees Table */}
      <div className="section-header" style={{ marginTop: '2.5rem' }}>
        <h2>{t('company.team_members')}</h2>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>{t('auth.first_name')}</th>
              <th>{t('auth.email')}</th>
              <th>{t('department.type')}</th>
            </tr>
          </thead>
          <tbody>
            {company?.employees?.map((emp) => (
              <tr key={emp._id}>
                <td>{emp.firstName} {emp.lastName}</td>
                <td style={{ color: 'var(--text-muted)' }}>{emp.email}</td>
                <td>
                  <span className={`role-badge ${emp.role}`}>{t(`auth.role_${emp.role}`, { defaultValue: emp.role })}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Department Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="modal">
            <h3>Create Department</h3>
            <form onSubmit={handleCreateDept}>
              <div className="form-group">
                <label>Department Name</label>
                <input
                  type="text"
                  placeholder="e.g. Marketing, Sales"
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select
                  value={deptForm.type}
                  onChange={(e) => setDeptForm({ ...deptForm, type: e.target.value })}
                >
                  <option value="custom">Custom</option>
                  <option value="employees">Employees</option>
                  <option value="funds">Funds</option>
                  <option value="earnings">Earnings</option>
                  <option value="expenses">Expenses</option>
                </select>
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="Optional description"
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
