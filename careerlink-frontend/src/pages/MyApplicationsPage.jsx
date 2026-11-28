import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';

// Backend ApplicationStatus only supports these three values.
const STATUSES = ['APPLIED','SHORTLISTED','REJECTED'];

const STATUS_META = {
  APPLIED: { label: 'Applied', icon: '📝', cls: 'sc-1' },
  SHORTLISTED: { label: 'Shortlisted', icon: '⭐', cls: 'sc-2' },
  REJECTED: { label: 'Rejected', icon: '❌', cls: 'sc-6' },
};

export default function MyApplicationsPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [contacts, setContacts] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get('/applications/my');
      const data = res.data.data || [];
      setApps(data);

      // For listings the recruiter removed, look up the recruiter's public contact info.
      const recruiterIds = [...new Set(
        data.filter(a => a.job && a.job.active === false && a.job.postedBy != null)
            .map(a => a.job.postedBy)
      )];
      if (recruiterIds.length) {
        const entries = await Promise.all(recruiterIds.map(id =>
          api.get(`/profiles/${id}/public`)
             .then(r => [id, r.data.data])
             .catch(() => [id, null])
        ));
        setContacts(Object.fromEntries(entries));
      }
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [user]);

  const counts = STATUSES.reduce((acc,s) => ({...acc, [s]: apps.filter(a=>a.status===s).length}), {});
  const list = filter === 'ALL' ? apps : apps.filter(a => a.status === filter);

  const stats = STATUSES.map(s => ({ status: s, ...STATUS_META[s], n: counts[s] || 0 }));

  return (
    <div className="container">
      <div className="page-header">
        <p style={{marginBottom:'0.5rem', fontWeight:'600', color:'var(--primary)'}}>🎓 Job Seeker</p>
        <h1 style={{margin:0}}>My applications</h1>
        <p>Track every step of your job hunt in one place</p>
      </div>

      <div className="dashboard-grid">
        {stats.map((s,i)=>(
          <div key={i} className={`stat-card ${s.cls}`} onClick={()=>setFilter(filter===s.status ? 'ALL' : s.status)} style={{cursor:'pointer'}}>
            <div style={{fontSize:'1.5rem', marginBottom:'0.75rem'}}>{s.icon}</div>
            <div className="label">{s.label}</div>
            <div className="value">{s.n}</div>
          </div>
        ))}
      </div>

      <div style={{marginBottom:'1.5rem', display:'flex', gap:'0.5rem', flexWrap:'wrap'}}>
        {['ALL', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${filter===s ? 'btn-primary' : 'btn-secondary'}`} style={{width:'auto'}}>
            {s === 'ALL' ? 'All' : STATUS_META[s].label}
            {s !== 'ALL' && ` ${counts[s]||0}`}
          </button>
        ))}
      </div>

      {loading ? <div className="page-header"><h1>Loading…</h1></div> : list.length === 0 ? (
        <div className="empty-state">
          <div className="big-emoji">📋</div>
          <h3>{filter === 'ALL' ? 'No applications yet' : `No ${filter.toLowerCase()} applications`}</h3>
          <p>{filter === 'ALL' ? 'Browse open positions and apply to your dream job today.' : 'Keep applying — the right role is out there!'}</p>
          <Link to="/jobs" className="btn btn-primary btn-sm" style={{width:'auto'}}>🔍 Browse jobs</Link>
        </div>
      ) : (
        <div className="card-grid">
          {list.map(app => (
            <div key={app.applicationId} className="card">
              <div className="card-header" style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                <div>
                  <div className="card-title">{app.job?.title || `Job #${app.jobId}`}</div>
                  <div className="card-subtitle">{app.job?.company || '—'}</div>
                </div>
                <span className={`status-badge status-${app.status}`}>{STATUS_META[app.status]?.label || app.status}</span>
              </div>
              <div className="card-meta">
                {app.job?.location && <span className="meta-tag location">📍 {app.job.location}</span>}
                {app.job?.salaryRange && <span className="meta-tag salary">💰 {app.job.salaryRange}</span>}
                {app.job && app.job.active !== false && app.job.acceptingApplications === false && (
                  <span className="meta-tag" style={{background:'#fef2f2', color:'#b91c1c'}}>🔒 Closed</span>
                )}
              </div>
              {app.job && app.job.active === false && (
                <div style={{background:'#fff7ed', border:'1px solid #fed7aa', borderRadius:'12px', padding:'0.9rem', marginTop:'0.25rem', marginBottom:'0.5rem'}}>
                  <div style={{fontWeight:'700', color:'#9a3412', marginBottom:'0.35rem'}}>⚠️ Listing removed by the recruiter</div>
                  <p style={{fontSize:'0.85rem', color:'#c2410c', margin:'0 0 0.5rem'}}>
                    This role is no longer open, but your application status is saved.
                  </p>
                  <div style={{fontSize:'0.85rem', color:'#7c2d12'}}>
                    <strong>Contact recruiter:</strong>{' '}
                    {contacts[app.job.postedBy]
                      ? `${contacts[app.job.postedBy].name || 'Recruiter'}${contacts[app.job.postedBy].title ? ` · ${contacts[app.job.postedBy].title}` : ''}`
                      : (app.job.postedBy != null ? `Recruiter #${app.job.postedBy}` : '—')}
                  </div>
                </div>
              )}
              {app.job?.postedBy === undefined && (
                <div style={{fontSize:'0.85rem', color:'var(--gray-400)'}}>Posted #{app.jobId}</div>
              )}
              {app.coverLetter && <p style={{color:'var(--gray-400)', fontSize:'0.9rem', lineHeight:'1.6'}}>"{app.coverLetter.length>180 ? app.coverLetter.slice(0,180)+'…' : app.coverLetter}"</p>}
              <div className="card-actions">
                <Link to={`/jobs/${app.jobId}`} className="btn btn-secondary btn-sm">View job →</Link>
                <Link to={`/profiles/${user.userId}`} className="btn btn-secondary btn-sm">My profile</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
