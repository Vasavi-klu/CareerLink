import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../api/api';

export default function ProfilePage() {
  const { user, isRecruiter } = useAuth();
  const recruiter = isRecruiter();
  const [form, setForm] = useState({ name: '', title: '', summary: '', skills: '', experience: '', education: '' });
  const [existing, setExisting] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const applyProfile = (p) => {
    setExisting(p);
    setForm({
      name: p.name || '',
      title: p.title || '',
      summary: p.summary || '',
      skills: (p.skills || []).join(', '),
      experience: p.experience || '',
      education: p.education || ''
    });
  };

  useEffect(() => {
    const load = async () => {
    try {
      const res = await api.get('/profiles/me');
      const p = res.data.data;
      if (p) applyProfile(p);
    } catch (err) {
      // No profile yet -> stay in "create" mode. Show only real errors (5xx/network).
      const status = err.response?.status;
      if (status && status >= 500) {
        setMsg({ type: 'error', text: 'Could not load profile. Please make sure the profile-service and gateway are running.' });
      }
      setExisting(null);
    } finally { setLoading(false); }
  };
    load();
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setMsg(null);
    setSaving(true);
    const hadResume = !!resumeFile;
    let profileSaved = false;
    try {
      const skills = form.skills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await api.post('/profiles', { ...form, skills });
      let saved = res.data.data;
      profileSaved = true;

      // Upload the staged resume after the profile row exists, so it persists on save.
      if (resumeFile) {
        const data = new FormData();
        data.append('file', resumeFile);
        const up = await api.post('/profiles/resume', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        if (up.data?.data) saved = up.data.data;
        setResumeFile(null);
      }

      if (saved) applyProfile(saved);
      setMsg({ type: 'success', text: hadResume ? '✅ Profile and resume saved!' : '✅ Profile saved!' });
    } catch (err) {
      const status = err.response?.status;
      const detail = err.response?.data?.message || err.message || 'Unknown error';
      const prefix = profileSaved
        ? 'Profile saved, but the resume upload failed'
        : 'Failed to save profile';
      setMsg({
        type: 'error',
        text: `${prefix}${status ? ` (HTTP ${status})` : ''}: ${detail}`
      });
    } finally { setSaving(false); }
  };

  const selectResume = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const size = file.size / 1024 / 1024;
    if (size > 10) {
      setMsg({ type: 'error', text: `File too large: ${size.toFixed(2)}MB. Max 10MB please.` });
      return;
    }
    // Stage only — it is uploaded when "Save profile" is clicked.
    setResumeFile(file);
    setMsg({ type: 'success', text: `📄 "${file.name}" ready — click "Save profile" to upload it.` });
  };

  const downloadResume = async () => {
    try {
      const res = await api.get(`/profiles/resume/${user.userId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = existing?.resumeFilename || `${form.name || user.username}-resume.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) {
        setMsg({ type: 'error', text: 'No resume on file. Upload one first!' });
      } else if (status === 403) {
        setMsg({ type: 'error', text: 'You are not authorized to download this resume.' });
      } else {
        setMsg({ type: 'error', text: `Download failed (HTTP ${status || 'error'}) — please try again.` });
      }
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <p style={{marginBottom:'0.5rem', fontWeight:'600', color:'var(--primary)'}}>{recruiter ? '🏢 Recruiter profile' : '👤 Profile'}</p>
        <h1 style={{margin:0}}>
          {existing ? 'Edit my profile' : (recruiter ? 'Set up your recruiter profile' : 'Create your profile')}
        </h1>
        <p>
          {recruiter
            ? 'Tell candidates about you and your company. This is shown as the contact on your job listings.'
            : 'Complete your profile so recruiters can discover you. A strong profile + resume wins interviews.'}
        </p>
      </div>

      {msg && <div className={`alert alert-${msg.type}`} style={{marginBottom:'1.5rem'}}>{msg.text}</div>}

      <div style={{display:'grid', gridTemplateColumns:'1.5fr 1fr', gap:'1.5rem'}}>
        <div className="profile-section">
          <h3>🎯 {recruiter ? 'Recruiter & company details' : 'Personal & professional details'}</h3>
          {loading ? <p>Loading profile…</p> : (
            <form onSubmit={save}>
              <div className="form-group"><label>{recruiter ? 'Full name *' : 'Full name *'}</label>
                <input required value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Aarav Sharma" />
              </div>
              <div className="form-group"><label>{recruiter ? 'Role / Designation' : 'Professional title'}</label>
                <input value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder={recruiter ? 'Talent Acquisition Lead · Acme Corp' : 'Senior Software Engineer · Full Stack'} />
              </div>
              <div className="form-group"><label>{recruiter ? 'About the company' : 'Professional summary'}</label>
                <textarea value={form.summary} onChange={e => setForm({...form, summary:e.target.value})} placeholder={recruiter ? 'A short intro about your team, mission and the kind of talent you hire…' : "2-3 lines that highlight your top achievements, tech stack, and what you're looking for…"} style={{minHeight:'120px'}} />
              </div>
              <div className="form-group"><label>{recruiter ? 'Hiring areas (comma separated)' : 'Skills (comma separated)'}</label>
                <input value={form.skills} onChange={e => setForm({...form, skills:e.target.value})} placeholder={recruiter ? 'Engineering, Product, Design' : 'Java, Spring Boot, React, Microservices, Kubernetes'} />
                {form.skills && (
                  <div className="skills-tags">
                    {form.skills.split(',').map(s=>s.trim()).filter(Boolean).map((s,i)=><span key={i} className="skill-tag">{s}</span>)}
                  </div>
                )}
              </div>
              <div className="form-group"><label>{recruiter ? 'Hiring experience' : 'Experience'}</label>
                <textarea value={form.experience} onChange={e => setForm({...form, experience:e.target.value})} placeholder={recruiter ? 'Years hiring, team size, roles you typically fill…' : 'List your top 2-3 roles with company, duration, and key accomplishments…'} style={{minHeight:'140px'}} />
              </div>
              <div className="form-group"><label>{recruiter ? 'Company / location' : 'Education'}</label>
                <textarea value={form.education} onChange={e => setForm({...form, education:e.target.value})} placeholder={recruiter ? 'Acme Corp · Bengaluru, India' : 'B.Tech, IIT Bombay · 2022 · Computer Science'} style={{minHeight:'100px'}} />
              </div>
              <button className="btn btn-primary" type="submit" disabled={saving} style={{marginTop:'0.5rem'}}>
                {saving ? 'Saving…' : '💾 Save profile'}
              </button>
            </form>
          )}
        </div>

        <div style={{display:'flex', flexDirection:'column', gap:'1.5rem'}}>
          {!recruiter && (
            <div className="profile-section">
              <h3>📄 Resume</h3>
              {existing?.hasResume && !resumeFile && (
                <div style={{display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem', padding:'1rem', borderRadius:'12px', background:'#ecfdf5', border:'1px solid #a7f3d0'}}>
                  <div style={{fontSize:'1.5rem'}}>✅</div>
                  <div>
                    <div style={{fontWeight:'700', color:'#065f46'}}>{existing.resumeFilename || 'Your resume'}</div>
                    <div style={{fontSize:'0.8rem', color:'#047857'}}>On file · ready to share with recruiters</div>
                  </div>
                </div>
              )}
              {resumeFile && (
                <div style={{display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem', padding:'1rem', borderRadius:'12px', background:'#eef2ff', border:'1px solid #c7d2fe'}}>
                  <div style={{fontSize:'1.5rem'}}>🕒</div>
                  <div>
                    <div style={{fontWeight:'700', color:'#3730a3'}}>{resumeFile.name}</div>
                    <div style={{fontSize:'0.8rem', color:'#4338ca'}}>Will be uploaded when you click "Save profile"</div>
                  </div>
                </div>
              )}
              <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
                <label className="btn btn-secondary" style={{cursor:'pointer', justifyContent:'flex-start'}}>
                  ⬆️ {existing?.hasResume ? 'Replace resume (PDF/DOCX)' : 'Upload resume (PDF/DOCX)'}
                  <input type="file" accept=".pdf,.doc,.docx,application/pdf" onChange={selectResume} style={{display:'none'}} />
                </label>
                <button
                  className="btn btn-secondary"
                  onClick={downloadResume}
                  disabled={!existing?.hasResume}
                  style={{justifyContent:'flex-start', opacity: existing?.hasResume ? 1 : 0.5}}
                >
                  ⬇️ Download resume
                </button>
              </div>
              <p style={{fontSize:'0.8rem', color:'var(--gray-400)', marginTop:'1rem', lineHeight:'1.6'}}>
                Tip: Keep your resume named <strong>First-Last-Resume.pdf</strong> and under 10MB.
              </p>
            </div>
          )}

          <div className="profile-section">
            <h3>{recruiter ? '🔗 Your public profile' : '👀 Preview quick tips'}</h3>
            <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
              <Link to={`/profiles/${user.userId}`} className="btn btn-secondary" style={{justifyContent:'flex-start'}}>🔗 Preview public profile</Link>
            </div>
            {!recruiter && (
              <ul style={{color:'var(--gray-400)', paddingLeft:'1.1rem', lineHeight:'2', fontSize:'0.9rem', marginTop:'1rem'}}>
                <li>Add a clear professional title (example: "Full-Stack Engineer · React + Node")</li>
                <li>List 5-10 skills that match your target roles</li>
                <li>Write a 2-3 line summary — metrics help!</li>
                <li>Upload an ATS-friendly PDF resume</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
