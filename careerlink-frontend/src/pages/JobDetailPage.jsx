import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';

const STATUS_COPY = {
  APPLIED: { emoji: '📨', title: 'Application received', note: 'The recruiter has not reviewed your application yet.' },
  SHORTLISTED: { emoji: '⭐', title: 'You have been shortlisted!', note: 'The recruiter liked your profile — expect to be contacted soon.' },
  REJECTED: { emoji: '❌', title: 'Application not selected', note: 'This role was not a match this time. Keep applying!' },
};

export default function JobDetailPage() {
  const { jobId } = useParams();
  const { user, isRecruiter, isJobSeeker } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [myApp, setMyApp] = useState(null);
  const [applicantsCount, setApplicantsCount] = useState(0);
  const [contact, setContact] = useState(null);
  const [cover, setCover] = useState('');
  const [toggling, setToggling] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get(`/jobs/${jobId}`);
      const j = res.data.data;
      setJob(j);
      // For a listing the recruiter removed, look up the recruiter's public contact info.
      if (j && j.active === false && j.postedBy != null) {
        api.get(`/profiles/${j.postedBy}/public`)
          .then(r => setContact(r.data.data))
          .catch(() => setContact(null));
      }
      if (isRecruiter()) {
        const apps = await api.get(`/applications/by-job/${jobId}`).catch(() => ({ data: { data: [] } }));
        setApplicantsCount((apps.data.data || []).length);
      }
      if (isJobSeeker()) {
        const my = await api.get('/applications/me').catch(() => ({ data: { data: [] } }));
        const found = (my.data.data || []).find(a => String(a.jobId) === String(jobId));
        setMyApp(found || null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [jobId, user]);

  const apply = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/applications', { jobId: Number(jobId), coverLetter: cover });
      setMsg({ type: 'success', text: '🎉 Application submitted! Recruiters will see your profile instantly.' });
      await load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to apply. Make sure you have a Profile created first.' });
    }
  };

  const toggleAccepting = async () => {
    const next = !(job.acceptingApplications !== false);
    setToggling(true);
    try {
      await api.patch(`/jobs/${jobId}/accepting-applications`, null, { params: { accepting: next } });
      setMsg({ type: 'success', text: next ? '🟢 Applications reopened for this job.' : '🔴 Applications closed for this job.' });
      await load();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to update the listing' });
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <div className="container"><div className="page-header"><h1>Loading job…</h1></div></div>;
  if (!job) return <div className="container"><div className="empty-state"><div className="big-emoji">❌</div><h3>Job not found</h3><p>The job you're looking for may have been removed.</p><Link to="/jobs" className="btn btn-primary btn-sm" style={{ width: 'auto' }}>← Back to jobs</Link></div></div>;

  const isOwner = isRecruiter() && job.postedBy === user.userId;
  const removed = job.active === false;
  const accepting = job.acceptingApplications !== false;
  const contactLine = contact
    ? `${contact.name || 'Recruiter'}${contact.title ? ` · ${contact.title}` : ''}`
    : (job.postedBy != null ? `Recruiter #${job.postedBy}` : null);
  const reqs = job.requirements ? job.requirements.split(',').map(r => r.trim()).filter(Boolean) : [];
  const statusCopy = myApp ? STATUS_COPY[myApp.status] : null;

  return (
    <div className="container">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/jobs" className="btn btn-secondary btn-sm" style={{ width: 'auto' }}>← Back to all jobs</Link>
      </div>

      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {removed && (
        <div style={{
          background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '14px',
          padding: '1rem 1.25rem', marginBottom: '1.5rem', color: '#9a3412',
        }}>
          <div style={{ fontWeight: '700', marginBottom: '0.25rem' }}>⚠️ This listing has been removed by the recruiter</div>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#c2410c' }}>
            The role is no longer open. If you applied, your application status is saved
            {contactLine && <> — you can reach the recruiter at <strong>{contactLine}</strong></>}.
          </p>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div className="profile-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--gray-200)' }}>
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
              <div style={{
                width: '72px', height: '72px', borderRadius: '20px',
                background: 'linear-gradient(135deg,#6366f1,#ec4899)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', color: 'white',
                boxShadow: '0 12px 32px rgba(99,102,241,0.35)'
              }}>💼</div>
              <div>
                <h1 style={{ fontSize: '1.85rem', fontWeight: '800', letterSpacing: '-0.02em', color: 'var(--dark)', marginBottom: '0.35rem' }}>{job.title}</h1>
                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--gray-400)' }}>{job.company}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {isOwner && (
                <>
                  <Link to={`/my-jobs/${jobId}/applicants`} className="btn btn-secondary btn-sm" style={{ width: 'auto' }}>
                    👥 {applicantsCount} Applicants
                  </Link>
                  <button onClick={() => navigate('/my-jobs')} className="btn btn-primary btn-sm" style={{ width: 'auto' }}>✏️ Edit listing</button>
                </>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem' }}>
            {job.location && <span className="meta-tag location">📍 {job.location}</span>}
            {job.salaryRange && <span className="meta-tag salary">💰 {job.salaryRange}</span>}
            <span className="meta-tag" style={{ background: removed ? '#fff7ed' : accepting ? '#ecfdf5' : '#fef2f2', color: removed ? '#9a3412' : accepting ? '#047857' : '#b91c1c' }}>
              {removed ? '🗑️ Listing removed' : accepting ? '🟢 Accepting applications' : '🔴 Applications closed'}
            </span>
            {isOwner && <span className="meta-tag" style={{ background: '#ede9fe', color: '#5b21b6' }}>👤 Posted by you</span>}
          </div>

          {reqs.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.85rem', color: 'var(--dark)' }}>✅ Requirements</h3>
              <div className="skills-tags">
                {reqs.map((r, i) => <span key={i} className="skill-tag">{r}</span>)}
              </div>
            </div>
          )}

          {job.description && (
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.85rem', color: 'var(--dark)' }}>📝 Description</h3>
              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--gray-600)', lineHeight: '1.75', fontSize: '0.98rem' }}>{job.description}</p>
            </div>
          )}
        </div>

        <div className="profile-section">
          <h3>{isJobSeeker() ? '🚀 Your application' : '🔎 Applicant actions'}</h3>
          {isJobSeeker() ? (
            myApp ? (
              <div style={{
                background: myApp.status === 'SHORTLISTED' ? '#ecfdf5' : myApp.status === 'REJECTED' ? '#fef2f2' : '#eef2ff',
                border: `1px solid ${myApp.status === 'SHORTLISTED' ? '#a7f3d0' : myApp.status === 'REJECTED' ? '#fecaca' : '#c7d2fe'}`,
                borderRadius: '14px', padding: '1.25rem', textAlign: 'center'
              }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{statusCopy?.emoji || '✅'}</div>
                <div style={{ fontWeight: '700', marginBottom: '0.35rem', color: 'var(--dark)' }}>{statusCopy?.title || 'You have applied!'}</div>
                <p style={{ fontSize: '0.9rem', color: 'var(--gray-600)', marginBottom: '0.85rem' }}>{statusCopy?.note}</p>
                <span className={`status-badge status-${myApp.status}`}>{myApp.status}</span>
                {removed && contactLine && (
                  <div style={{ fontSize: '0.85rem', marginTop: '1rem', color: '#9a3412' }}>
                    Listing removed — contact the recruiter: <strong>{contactLine}</strong>
                  </div>
                )}
                <div style={{ fontSize: '0.85rem', marginTop: '1rem' }}>
                  Track it anytime in <Link to="/my-applications" style={{ fontWeight: '700' }}>My Applications</Link>.
                </div>
              </div>
            ) : removed ? (
              <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '14px', padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🗑️</div>
                <div style={{ fontWeight: '700', color: '#9a3412', marginBottom: '0.35rem' }}>This listing was removed</div>
                <p style={{ fontSize: '0.9rem', color: '#c2410c', margin: 0 }}>
                  The recruiter has taken this role down.
                  {contactLine && <> Contact: <strong>{contactLine}</strong>.</>}
                </p>
                <Link to="/jobs" className="btn btn-secondary btn-sm" style={{ width: 'auto', marginTop: '1rem' }}>🔍 Find similar jobs</Link>
              </div>
            ) : accepting ? (
              <form onSubmit={apply}>
                <p style={{ color: 'var(--gray-400)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  Your profile + resume will be shared with the recruiter instantly.
                </p>
                <div className="form-group">
                  <label>Cover letter (optional)</label>
                  <textarea value={cover} onChange={e => setCover(e.target.value)} placeholder="A short note about why you're a great fit…" style={{ minHeight: '140px' }} />
                </div>
                <button className="btn btn-primary" type="submit">✨ Submit application</button>
              </form>
            ) : (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '14px', padding: '1.25rem', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔒</div>
                <div style={{ fontWeight: '700', color: '#991b1b', marginBottom: '0.35rem' }}>Applications closed</div>
                <p style={{ fontSize: '0.9rem', color: '#b91c1c', margin: 0 }}>
                  The recruiter is no longer accepting applications for this role.
                </p>
                <Link to="/jobs" className="btn btn-secondary btn-sm" style={{ width: 'auto', marginTop: '1rem' }}>🔍 Find similar jobs</Link>
              </div>
            )
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="stat-card sc-1" style={{ padding: '1.25rem' }}>
                <div className="label">Total applicants</div>
                <div className="value" style={{ fontSize: '2rem' }}>{applicantsCount}</div>
              </div>
              {isOwner ? (
                <>
                  <Link to={`/my-jobs/${jobId}/applicants`} className="btn btn-primary" style={{ width: '100%' }}>Manage pipeline →</Link>
                  <button
                    onClick={toggleAccepting}
                    disabled={toggling}
                    className="btn btn-secondary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {toggling ? 'Updating…' : accepting ? '🔒 Stop accepting applications' : '🟢 Reopen applications'}
                  </button>
                </>
              ) : (
                <p style={{ fontSize: '0.9rem', color: 'var(--gray-400)', textAlign: 'center' }}>
                  Only the job owner can manage applicants for this role.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
