import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCompanyByInvite, joinCompany } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function JoinCompany() {
  const { code } = useParams();
  const { user, refreshUser } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (code) {
      getCompanyByInvite(code)
        .then((res) => setCompany(res.data))
        .catch(() => setError(t('company.error_invalid_invite')))
        .finally(() => setLoading(false));
    }
  }, [code, t]);

  const handleJoin = async () => {
    if (!user) {
      navigate(`/register?redirect=/join/${code}`);
      return;
    }

    setJoining(true);
    setError('');
    try {
      await joinCompany({ inviteCode: code });
      await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setJoining(false);
    }
  };

  if (loading) return <div className="spinner" />;

  return (
    <div className="join-container">
      <div className="card join-card" style={{ padding: '3rem 2rem' }}>
        {error && !company ? (
          <>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>😕</div>
            <h2>{t('company.invalid_invite_link', { defaultValue: 'Invalid Invite' })}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
              {t('company.invite_link_expired', { defaultValue: 'This link is expired.' })}
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              {t('common.dashboard')}
            </button>
          </>
        ) : (
          <>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🏢</div>
            <h2>{t('auth.sign_up_to_join')}</h2>
            <div className="company-name">{company?.name}</div>
            <p className="manager-info">
              {t('company.managed_by', { manager: `${company?.manager?.firstName} ${company?.manager?.lastName}` })}
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <button
              className="btn btn-primary btn-full"
              onClick={handleJoin}
              disabled={joining}
              style={{ fontSize: '1.05rem', padding: '0.85rem' }}
            >
              {!user ? t('auth.sign_up_to_join') : joining ? t('common.loading') : t('common.join')}
            </button>
            
            {!user && (
              <p className="auth-footer" style={{ marginTop: '1.5rem' }}>
                {t('auth.already_have_account')}{' '}
                <Link to={`/login?redirect=/join/${code}`}>{t('auth.login')}</Link>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
