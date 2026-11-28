import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';

export default function JobsPage() {
  const { user, isRecruiter } = useAuth();
  const [search, setSearch] = useState('');
  const [jobs, setJobs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newJob, setNewJob] = useState({ title: '', company: '', location: '', description: '', salaryRange: '', requirements: '' });
  const [msg, setMsg] = useState(null);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs', { params: { search } });
      setJobs(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { loadJobs(); }, [search]);

  const createJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', newJob);
      setNewJob({ title: '', company: '', location: '', description: '', salaryRange: '', requirements: '' });
      setShowModal(false);
      setMsg({ type: 'success', text: '✅ Job posted successfully!' });
      loadJobs();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Failed to post job' });
    }
  };

  const recruiter = isRecruiter();
  // Recruiters only manage their own listings — other recruiters' jobs are hidden.
  const visibleJobs = recruiter ? jobs.filter(j => j.postedBy === user.userId) : jobs;

  return (
    <div className="container">
      <div className="job-list-header">
        <div className="page-header" style={{ margin: 0 }}>
          <p style={{ marginBottom: '0.5rem', fontWeight: '600', color: 'var(--primary)' }}>
            {recruiter ? '🏢 My listings' : 'Opportunities'}
          </p>
          <h1 style={{ margin: 0 }}>{recruiter ? 'Jobs you posted' : 'Find your dream job'}</h1>
          <p>
            {recruiter
              ? 'Only your own postings are shown here — manage applicants or close a listing'
              : 'Browse open positions and take the next step in your career'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            className="search-input"
            placeholder="🔍 Search by title, company, location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {recruiter && (
            <button className="btn btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => setShowModal(true)}>
              ➕ Post Job
            </button>
          )}
        </div>
      </div>

      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {loading ? <div className="page-header"><h1>Loading jobs…</h1></div> : visibleJobs.length === 0 ? (
        <div className="empty-state">
          <div className="big-emoji">🔍</div>
          <h3>{recruiter ? 'You haven’t posted any jobs yet' : 'No jobs found'}</h3>
          <p>
            {recruiter
              ? 'Create your first opening to start receiving applications.'
              : search ? `Try a different search for "${search}".` : 'No listings yet — check back soon!'}
          </p>
          {recruiter && (
            <button className="btn btn-primary btn-sm" style={{ width: 'auto' }} onClick={() => setShowModal(true)}>
              ➕ Post your first job
            </button>
          )}
        </div>
      ) : (
        <div className="card-grid">
          {visibleJobs.map(job => {
            const open = job.acceptingApplications !== false;
            return (
              <div className="card" key={job.jobId}>
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div className="card-title">{job.title}</div>
                    <div className="card-subtitle">{job.company}</div>
                  </div>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px',
                    background: 'linear-gradient(135deg,#6366f1,#ec4899)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.2rem', color: 'white'
                  }}>💼</div>
                </div>
                <div className="card-meta">
                  {job.location && <span className="meta-tag location">📍 {job.location}</span>}
                  {job.salaryRange && <span className="meta-tag salary">💰 {job.salaryRange}</span>}
                  <span className="meta-tag" style={{
                    background: open ? '#ecfdf5' : '#fef2f2',
                    color: open ? '#047857' : '#b91c1c'
                  }}>
                    {open ? '🟢 Open' : '🔴 Closed'}
                  </span>
                </div>
                {job.description && (
                  <p style={{ color: 'var(--gray-400)', marginBottom: '0.5rem', fontSize: '0.9rem', lineHeight: '1.6' }}>
                    {job.description.length > 140 ? job.description.slice(0, 140) + '…' : job.description}
                  </p>
                )}
                {job.requirements && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {job.requirements.split(',').slice(0, 3).map((r, i) => (
                      <span key={i} className="skill-tag" style={{ fontSize: '0.75rem' }}>{r.trim()}</span>
                    ))}
                  </div>
                )}
                <div className="card-actions">
                  <Link to={`/jobs/${job.jobId}`} className="btn btn-primary btn-sm">View Details →</Link>
                  {recruiter && (
                    <Link to={`/my-jobs/${job.jobId}/applicants`} className="btn btn-secondary btn-sm">👥 Applicants</Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>➕ Post a new job</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={createJob}>
              <div className="form-group"><label>Job title *</label>
                <input required value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} placeholder="Senior Software Engineer" />
              </div>
              <div className="form-group"><label>Company *</label>
                <input required value={newJob.company} onChange={e => setNewJob({ ...newJob, company: e.target.value })} placeholder="Your company name" />
              </div>
              <div className="form-group"><label>Location *</label>
                <input required value={newJob.location} onChange={e => setNewJob({ ...newJob, location: e.target.value })} placeholder="Remote / Bengaluru / New York" />
              </div>
              <div className="form-group"><label>Salary (optional)</label>
                <input value={newJob.salaryRange} onChange={e => setNewJob({ ...newJob, salaryRange: e.target.value })} placeholder="$100K - $140K / ₹15 LPA" />
              </div>
              <div className="form-group"><label>Requirements (comma separated)</label>
                <input value={newJob.requirements} onChange={e => setNewJob({ ...newJob, requirements: e.target.value })} placeholder="Java, React, Microservices" />
              </div>
              <div className="form-group"><label>Job description</label>
                <textarea value={newJob.description} onChange={e => setNewJob({ ...newJob, description: e.target.value })} placeholder="Tell candidates about the role, responsibilities, your culture…" />
              </div>
              <button className="btn btn-primary" type="submit" style={{ marginTop: '0.5rem' }}>✨ Publish job</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
