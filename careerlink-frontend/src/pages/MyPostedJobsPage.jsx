import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';

export default function MyPostedJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [appsCounts, setAppsCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs/recruiter/my');
      const list = res.data.data || [];
      setJobs(list);
      if (list.length > 0) {
        const ids = list.map(j => j.jobId).join(',');
        const appsRes = await api.get(`/applications/by-jobs?jobIds=${ids}`).catch(() => ({data:{data:[]}}));
        const appsList = appsRes.data.data || [];
        const counts = appsList.reduce((acc, a) => ({...acc, [a.jobId]: (acc[a.jobId]||0)+1}), {});
        setAppsCounts(counts);
      }
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [user]);

  const startEdit = (j) => {
    setEditing(j.jobId);
    setForm({ title: j.title, company: j.company, location: j.location || '', salaryRange: j.salaryRange || '', requirements: j.requirements || '', description: j.description || '' });
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/jobs/${editing}`, form);
      setMsg({ type:'success', text:'✅ Job updated!' });
      setEditing(null);
      load();
    } catch (err) {
      setMsg({ type:'error', text: err.message || 'Failed to update job' });
    }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this job listing? Applications will be unaffected but listing will be removed.')) return;
    try {
      setBusyId(id);
      await api.delete(`/jobs/${id}`);
      setMsg({ type:'success', text:'🗑️ Listing deleted.' });
      load();
    } catch (err) {
      setMsg({ type:'error', text: err.message || 'Delete failed' });
    } finally {
      setBusyId(null);
    }
  };

  const toggleAccepting = async (job) => {
    const next = job.acceptingApplications === false; // closed -> reopen, open -> close
    try {
      setBusyId(job.jobId);
      await api.patch(`/jobs/${job.jobId}/accepting-applications`, null, { params: { accepting: next } });
      setMsg({ type:'success', text: next ? '🟢 Applications reopened.' : '🔴 Applications closed for this job.' });
      load();
    } catch (err) {
      setMsg({ type:'error', text: err.message || 'Failed to update the listing' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <p style={{marginBottom:'0.5rem', fontWeight:'600', color:'var(--primary)'}}>🏢 Recruiter dashboard</p>
        <h1 style={{margin:0}}>My posted jobs</h1>
        <p>Create, edit, and manage all your job listings and applicant pipelines</p>
      </div>

      {msg && <div className={`alert alert-${msg.type}`} style={{marginBottom:'1.5rem'}}>{msg.text}</div>}

      <div style={{display:'flex', justifyContent:'flex-end', marginBottom:'1.5rem'}}>
        <Link to="/jobs" className="btn btn-primary btn-sm" style={{width:'auto'}}>+ Post new job</Link>
      </div>

      {loading ? <div className="page-header"><h1>Loading…</h1></div> : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="big-emoji">💼</div>
          <h3>No jobs posted yet</h3>
          <p>Create your first job opening to start attracting top talent today.</p>
          <Link to="/jobs" className="btn btn-primary btn-sm" style={{width:'auto'}}>+ Post your first job</Link>
        </div>
      ) : (
        <div className="card-grid">
          {jobs.map(job => {
            const open = job.acceptingApplications !== false;
            return (
              <div key={job.jobId} className="card">
                <div className="card-header" style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                  <div>
                    <div className="card-title">{job.title}</div>
                    <div className="card-subtitle">{job.company}</div>
                  </div>
                  <div style={{display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'0.5rem'}}>
                    <span className="meta-tag" style={{background:'linear-gradient(135deg,#eef2ff,#f0f9ff)', color:'var(--primary-dark)'}}>
                      👥 {appsCounts[job.jobId] || 0} applicants
                    </span>
                    <span className="meta-tag" style={{background: open ? '#ecfdf5' : '#fef2f2', color: open ? '#047857' : '#b91c1c'}}>
                      {open ? '🟢 Open' : '🔴 Closed'}
                    </span>
                  </div>
                </div>
                <div className="card-meta">
                  {job.location && <span className="meta-tag location">📍 {job.location}</span>}
                  {job.salaryRange && <span className="meta-tag salary">💰 {job.salaryRange}</span>}
                </div>
                {job.description && (
                  <p style={{color:'var(--gray-400)', fontSize:'0.9rem', lineHeight:'1.6', marginBottom:'0.5rem'}}>
                    {job.description.length > 100 ? job.description.slice(0,100)+'…' : job.description}
                  </p>
                )}
                <div className="card-actions">
                  <Link to={`/my-jobs/${job.jobId}/applicants`} className="btn btn-primary btn-sm">👥 Applicants</Link>
                  <button className="btn btn-secondary btn-sm" onClick={() => toggleAccepting(job)} disabled={busyId === job.jobId}>
                    {open ? '🔒 Close' : '🟢 Reopen'}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => startEdit(job)}>✏️ Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => del(job.jobId)} disabled={busyId === job.jobId}>🗑️</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>✏️ Edit job</h3>
              <button className="close-btn" onClick={() => setEditing(null)}>×</button>
            </div>
            <form onSubmit={save}>
              <div className="form-group"><label>Job title *</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
              </div>
              <div className="form-group"><label>Company *</label>
                <input required value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
              </div>
              <div className="form-group"><label>Location</label>
                <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
              </div>
              <div className="form-group"><label>Salary</label>
                <input value={form.salaryRange} onChange={e => setForm({...form, salaryRange: e.target.value})} />
              </div>
              <div className="form-group"><label>Requirements (comma separated)</label>
                <input value={form.requirements} onChange={e => setForm({...form, requirements: e.target.value})} />
              </div>
              <div className="form-group"><label>Description</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} style={{minHeight:'120px'}} />
              </div>
              <button className="btn btn-primary" type="submit" style={{marginTop:'0.5rem'}}>💾 Save changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
