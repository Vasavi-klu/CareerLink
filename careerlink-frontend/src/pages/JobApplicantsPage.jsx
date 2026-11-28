import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/api.js';

// Backend ApplicationStatus only supports these three values.
const STATUSES = ['APPLIED', 'SHORTLISTED', 'REJECTED'];

const statusKickoff = {
  APPLIED: '💬 Review the application and decide next steps',
  SHORTLISTED: '📅 Reach out to schedule an interview',
  REJECTED: '📧 A decision has been made on this candidate',
};

const STATUS_LABEL = {
  APPLIED: 'Applied',
  SHORTLISTED: 'Shortlisted',
  REJECTED: 'Rejected',
};

export default function JobApplicantsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [message, setMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    loadData();
  }, [jobId, filter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const jobRes = await api.get(`/jobs/${jobId}`);
      setJob(jobRes.data.data);

      let appRes;
      if (filter === 'ALL') {
        appRes = await api.get(`/applications/by-job/${jobId}`);
      } else {
        appRes = await api.get(`/applications/by-job/${jobId}/status/${filter}`);
      }
      setApplications(appRes.data.data || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (applicationId, newStatus) => {
    if (!newStatus) return;
    try {
      setUpdatingId(applicationId);
      await api.put(`/applications/${applicationId}/status`, { status: newStatus });
      setMessage(`✅ Application moved to ${newStatus}`);
      setTimeout(() => setMessage(''), 3200);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = STATUSES.reduce((acc, s) => ({ ...acc, [s]: applications.filter(a => a.status === s).length }), {});
  const total = applications.length;

  const stats = [
    { label: 'Total', n: total, cls: 'sc-5', icon: '👥', filter: 'ALL' },
    { label: 'Applied', n: counts.APPLIED || 0, cls: 'sc-1', icon: '📝', filter: 'APPLIED' },
    { label: 'Shortlisted', n: counts.SHORTLISTED || 0, cls: 'sc-2', icon: '⭐', filter: 'SHORTLISTED' },
    { label: 'Rejected', n: counts.REJECTED || 0, cls: 'sc-6', icon: '❌', filter: 'REJECTED' },
  ];

  const initials = (name) => {
    if (!name) return '👤';
    return name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  };

  if (loading) return (
    <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
      <div className="big-emoji" style={{ animation: 'fadeIn 1s ease' }}>⏳</div>
      <p style={{ marginTop: '1rem', color: 'var(--gray-400)' }}>Loading applicants…</p>
    </div>
  );

  return (
    <div className="container">
      <button
        className="btn btn-secondary btn-sm"
        style={{ width: 'auto', marginBottom: '1.5rem' }}
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div style={{
        background: 'var(--gradient-job)',
        borderRadius: '28px',
        padding: '2.5rem',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        marginBottom: '1.75rem',
        boxShadow: 'var(--shadow-2xl)',
      }}>
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-80px',
          width: '360px',
          height: '360px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 65%)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-60px',
          left: '-60px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56,189,248,0.35) 0%, transparent 65%)',
        }} />
        <div style={{ position: 'relative' }}>
          <div style={{
            display: 'inline-block',
            padding: '0.35rem 0.85rem',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(12px)',
            fontSize: '0.8rem',
            fontWeight: '700',
            letterSpacing: '0.02em',
            marginBottom: '0.75rem',
          }}>
            🏢 Recruiter pipeline
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div style={{
              width: '72px',
              height: '72px',
              borderRadius: '22px',
              background: 'linear-gradient(135deg,#fff 0%,#f0f9ff 100%)',
              color: 'var(--job-blue)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              fontWeight: '800',
              boxShadow: '0 15px 35px rgba(0,0,0,0.18)',
            }}>
              🏢
            </div>
            <div style={{ flex: '1 1 300px' }}>
              <h1 style={{ fontSize: '2rem', margin: 0, fontWeight: '800', letterSpacing: '-0.02em' }}>
                Applicants for: {job?.title}
              </h1>
              <p style={{ margin: '0.35rem 0 0 0', opacity: 0.92, fontSize: '1.05rem' }}>
                {job?.company} · {job?.location ? `📍 ${job.location} · ` : ''}
                <span style={{ fontWeight: 600 }}>{total} total applicant{total === 1 ? '' : 's'}</span>
              </p>
            </div>
            <Link to={`/jobs/${jobId}`} className="btn btn-primary" style={{
              background: 'white',
              color: 'var(--job-blue)',
              border: 'none',
              boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
            }}>
              View job →
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {stats.map((s, i) => (
          <div
            key={i}
            className={`stat-card ${s.cls}`}
            onClick={() => setFilter(s.filter)}
            style={{ cursor: 'pointer' }}
          >
            <div style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>{s.icon}</div>
            <div className="label">{s.label}</div>
            <div className="value">{s.n}</div>
          </div>
        ))}
      </div>

      {message && <div className="alert alert-success" style={{ marginTop: '1.5rem' }}>{message}</div>}

      <div style={{ marginTop: '1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {['ALL', ...STATUSES].map(s => {
          const label = s === 'ALL' ? 'All' : STATUS_LABEL[s];
          const count = s === 'ALL' ? total : counts[s] || 0;
          const active = filter === s;
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}`}
              style={{ width: 'auto' }}
            >
              {label} <span style={{
                marginLeft: '0.25rem',
                padding: '0.1rem 0.55rem',
                borderRadius: '999px',
                fontSize: '0.75rem',
                background: active ? 'rgba(255,255,255,0.25)' : 'rgba(148,163,184,0.18)',
                fontWeight: 700,
              }}>{count}</span>
            </button>
          );
        })}
      </div>

      {applications.length === 0 ? (
        <div className="empty-state">
          <div className="big-emoji">{filter === 'ALL' ? '📭' : '🗂️'}</div>
          <h3>No applicants {filter !== 'ALL' ? `with status "${STATUS_LABEL[filter]?.toLowerCase()}"` : 'yet'}</h3>
          <p>{filter === 'ALL'
            ? 'Share this job with your network to receive qualified candidates.'
            : 'Try a different filter — great candidates are coming!'}</p>
          {filter !== 'ALL' && (
            <button className="btn btn-primary btn-sm" onClick={() => setFilter('ALL')} style={{ width: 'auto' }}>
              ↩️ Show all applicants
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.1rem' }}>
          {applications.map(app => {
            const name = app.applicant?.name || `Applicant #${app.userId}`;
            const avatar = initials(name);
            const isUpdating = updatingId === app.applicationId;
            return (
              <div
                key={app.applicationId}
                className="card"
                style={{ position: 'relative', overflow: 'hidden', animation: `fadeIn 0.5s ease` }}
              >
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '4px',
                  height: '100%',
                  background: app.status === 'SHORTLISTED' ? 'var(--gradient-success)'
                    : app.status === 'REJECTED' ? 'var(--gradient-danger)'
                    : 'var(--gradient-info)',
                }} />
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <div style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '22px',
                    background: 'linear-gradient(135deg,#6366f1 0%,#a855f7 100%)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.35rem',
                    fontWeight: '800',
                    flexShrink: 0,
                    boxShadow: '0 12px 28px rgba(99,102,241,0.28)',
                  }}>
                    {avatar}
                  </div>
                  <div style={{ flex: '1 1 280px', minWidth: '0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <Link
                        to={`/profiles/${app.userId}`}
                        style={{
                          fontWeight: 800,
                          fontSize: '1.15rem',
                          color: 'var(--gray-100)',
                          letterSpacing: '-0.01em',
                          textDecoration: 'none',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--gray-100)'}
                      >
                        {name} →
                      </Link>
                      {app.applicant?.title && (
                        <span style={{
                          color: 'var(--gray-400)',
                          fontSize: '0.9rem',
                          fontWeight: 500,
                        }}>🎯 {app.applicant.title}</span>
                      )}
                      <span className={`status-badge status-${app.status}`} style={{ marginLeft: 'auto' }}>
                        {STATUS_LABEL[app.status] || app.status}
                      </span>
                    </div>

                    {app.applicant?.skills && app.applicant.skills.length > 0 && (
                      <div className="skills-tags" style={{ marginTop: '0.75rem' }}>
                        {app.applicant.skills.slice(0, 6).map((s, i) => <span key={i} className="skill-tag">{s}</span>)}
                        {app.applicant.skills.length > 6 && (
                          <span className="skill-tag">+{app.applicant.skills.length - 6}</span>
                        )}
                      </div>
                    )}

                    {app.coverLetter && (
                      <div style={{
                        marginTop: '1rem',
                        padding: '1rem 1.1rem',
                        borderRadius: '14px',
                        background: 'linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(168,85,247,0.06) 100%)',
                        border: '1px solid rgba(99,102,241,0.14)',
                      }}>
                        <div style={{ fontWeight: 700, marginBottom: '0.35rem', fontSize: '0.85rem', color: 'var(--primary)' }}>
                          ✍️ Cover letter:
                        </div>
                        <p style={{
                          color: 'var(--gray-300)',
                          fontSize: '0.9rem',
                          lineHeight: 1.75,
                          whiteSpace: 'pre-wrap',
                          margin: 0,
                        }}>
                          {app.coverLetter.length > 260 ? app.coverLetter.slice(0, 260) + '…' : app.coverLetter}
                        </p>
                      </div>
                    )}

                    {statusKickoff[app.status] && (
                      <div style={{ marginTop: '0.85rem', fontSize: '0.82rem', color: 'var(--gray-400)', fontWeight: 500 }}>
                        💡 Suggested next step: <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{statusKickoff[app.status]}</span>
                      </div>
                    )}

                    <div style={{
                      color: 'var(--gray-400)',
                      fontSize: '0.8rem',
                      marginTop: '0.75rem',
                      fontWeight: 500,
                    }}>
                      📅 Applied on {new Date(app.appliedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', minWidth: '170px' }}>
                    <div style={{ position: 'relative' }}>
                      <label style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: 'var(--gray-400)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        display: 'block',
                        marginBottom: '0.35rem',
                      }}>
                        Update status
                      </label>
                      <select
                        value={isUpdating ? '' : app.status}
                        disabled={isUpdating}
                        onChange={(e) => updateStatus(app.applicationId, e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '12px',
                          border: '1.5px solid rgba(99,102,241,0.25)',
                          fontSize: '0.88rem',
                          fontWeight: 600,
                          background: 'rgba(30,41,59,0.55)',
                          color: 'var(--gray-100)',
                          backdropFilter: 'blur(8px)',
                          cursor: 'pointer',
                          transition: 'var(--transition)',
                          outline: 'none',
                        }}
                      >
                        <option value="" disabled>{isUpdating ? 'Updating…' : 'Change status…'}</option>
                        {STATUSES.map(s => (
                          <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                        ))}
                      </select>
                    </div>
                    <Link to={`/profiles/${app.userId}`} className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                      🔍 View full profile
                    </Link>
                    {app.applicant?.hasResume && (
                      <a
                        href={`/api/profiles/resume/${app.userId}`}
                        onClick={(e) => {
                          e.preventDefault();
                          (async () => {
                            try {
                              const res = await api.get(`/profiles/resume/${app.userId}`, { responseType: 'blob' });
                              const url = window.URL.createObjectURL(new Blob([res.data]));
                              const a = document.createElement('a');
                              a.href = url;
                              a.download = `${name.replace(/\s+/g, '-')}-Resume`;
                              a.click();
                              window.URL.revokeObjectURL(url);
                            } catch {
                              alert('Resume download failed');
                            }
                          })();
                        }}
                        className="btn btn-secondary btn-sm"
                        style={{ width: '100%', justifyContent: 'center', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981' }}
                      >
                        📄 Download resume
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
