import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchCompanies, sendJoinRequest } from '../utils/api';
import { useTranslation } from 'react-i18next';

export default function SearchCompany() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query) {
        handleSearch();
      } else {
        setResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSearch = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await searchCompanies(query);
      setResults(res.data);
    } catch (err) {
      setError(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (companyId) => {
    setError('');
    setSuccess('');
    try {
      await sendJoinRequest(companyId);
      setSuccess(t('common.success'));
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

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
        <h1>{t('dashboard.search_company')}</h1>
        <p>{t('dashboard.search_company_desc')}</p>
      </div>

      <div className="form-group" style={{ maxWidth: '600px' }}>
        <input
          type="text"
          placeholder={t('common.search')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="spinner" />
      ) : (
        <div className="card-grid" style={{ marginTop: '2rem' }}>
          {results.length === 0 && query && !loading && (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
              <p>{t('common.no_results', { defaultValue: 'No results found' })}</p>
            </div>
          )}
          {results.map((company) => (
            <div key={company._id} className="card">
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🏢</div>
              <h3 style={{ marginBottom: '0.5rem' }}>{company.name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                {t('company.managed_by', { manager: `${company.manager?.firstName} ${company.manager?.lastName}` })}
              </p>
              <button 
                className="btn btn-primary btn-full"
                onClick={() => handleRequest(company._id)}
              >
                {t('common.join')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
