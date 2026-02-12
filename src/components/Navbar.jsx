import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const changeLanguage = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  const initials = user
    ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()
    : '?';

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        CompanyHub
      </Link>

      <div className="navbar-links">
        {user && (
          <>
            <Link to="/dashboard" className={isActive('/dashboard')}>
              {t('common.dashboard')}
            </Link>
            {user?.company && (
              <Link
                to={`/company/${typeof user.company === 'object' ? user.company._id : user.company}`}
                className={location.pathname.startsWith('/company') ? 'active' : ''}
              >
                {t('common.my_company')}
              </Link>
            )}
            {!user?.company && (
              <Link to="/search" className={isActive('/search')}>
                {t('common.search')}
              </Link>
            )}
          </>
        )}
      </div>

      <div className="navbar-user">
        <select 
          onChange={changeLanguage} 
          value={i18n.language}
          className="lang-select"
          style={{
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-glass)',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.3rem 0.5rem',
            fontSize: '0.8rem',
            marginRight: '1rem',
            cursor: 'pointer',
            outline: 'none'
          }}
        >
          <option value="en">English</option>
          <option value="ar">العربية</option>
          <option value="tr">Türkçe</option>
        </select>
        {user && (
          <>
            <div className="navbar-avatar">{initials}</div>
            <button className="btn-logout" onClick={handleLogout}>
              {t('common.logout')}
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
