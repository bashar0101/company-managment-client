import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createCompany, joinCompany } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  // ... rest of state
  const [companyName, setCompanyName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // handleCreate...
  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await createCompany({ name: companyName });
      await refreshUser();
      navigate(`/company/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await joinCompany({ inviteCode });
      await refreshUser();
      navigate(`/company/${res.data.company._id}`);
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  // If user already has a company, redirect to company view
  if (user?.company) {
    const companyId = typeof user.company === 'object' ? user.company._id : user.company;
    const companyNameDisplay = typeof user.company === 'object' ? user.company.name : t('common.my_company');
    return (
      <div className="page-container">
        <div className="dashboard-welcome">
          <h1>{t('dashboard.welcome', { name: user.firstName })}</h1>
          <p>
            {t('dashboard.go_to_company_desc')} <strong>{companyNameDisplay}</strong>
          </p>
          <div className="dashboard-actions">
            <div
              className="card action-card create"
              onClick={() => navigate(`/company/${companyId}`)}
            >
              <div className="icon">🏢</div>
              <h3>{t('dashboard.go_to_company')}</h3>
              <p>{t('dashboard.go_to_company_desc')}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="dashboard-welcome">
        <h1>{t('dashboard.welcome', { name: user?.firstName })}</h1>
        <p>{t('dashboard.no_company')}</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="dashboard-actions">
          <div className="card action-card create" onClick={() => { setShowCreate(true); setShowJoin(false); }}>
            <div className="icon">🚀</div>
            <h3>{t('dashboard.create_company')}</h3>
            <p>{t('dashboard.create_company_desc')}</p>
          </div>

          <div className="card action-card join" onClick={() => { setShowJoin(true); setShowCreate(false); }}>
            <div className="icon">🤝</div>
            <h3>{t('dashboard.join_company')}</h3>
            <p>{t('dashboard.join_company_desc')}</p>
          </div>

          <div className="card action-card search" onClick={() => navigate('/search')}>
            <div className="icon">🔍</div>
            <h3>{t('dashboard.search_company')}</h3>
            <p>{t('dashboard.search_company_desc')}</p>
          </div>
        </div>

        {/* Create Company Modal */}
        {showCreate && (
          <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}>
            <div className="modal">
              <h3>{t('dashboard.create_company')}</h3>
              <form onSubmit={handleCreate}>
                <div className="form-group">
                  <label>{t('company.name')}</label>
                  <input
                    type="text"
                    placeholder={t('company.name')}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>
                    {t('common.cancel')}
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? t('common.loading') : t('dashboard.create_company')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Join Company Modal */}
        {showJoin && (
          <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowJoin(false)}>
            <div className="modal">
              <h3>{t('dashboard.join_company')}</h3>
              <form onSubmit={handleJoin}>
                <div className="form-group">
                  <label>{t('common.join')}</label>
                  <input
                    type="text"
                    placeholder={t('common.join')}
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowJoin(false)}>
                    {t('common.cancel')}
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? t('common.loading') : t('dashboard.join_company')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
