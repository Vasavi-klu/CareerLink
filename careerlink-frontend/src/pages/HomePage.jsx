import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';

export default function HomePage() {
  const { user, isRecruiter, isJobSeeker } = useAuth();
  const [stats, setStats] = useState({});
  const [recentJobs, setRecentJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postedJobs, setPostedJobs] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        if (isRecruiter()) {
          const jobsRes = await api.get('/jobs/recruiter/my');
          const jobs = jobsRes.data.data || [];
          setPostedJobs(jobs);
          if (jobs.length > 0) {
            const ids = jobs.map(j => j.jobId).join(',');
            const apps = await api.get(`/applications/by-jobs?jobIds=${ids}`).catch(() => ({ data: { data: [] } }));
            const appsList = apps.data.data || [];
            setApplications(appsList);
            setStats({
              totalJobs: jobs.length,
              totalApps: appsList.length,
              shortlisted: appsList.filter(a => a.status === 'SHORTLISTED').length,
              rejected: appsList.filter(a => a.status === 'REJECTED').length,
            });
          } else {
            setStats({ totalJobs: 0, totalApps: 0, shortlisted: 0, rejected: 0 });
          }
          setRecentJobs(jobs.slice(0, 5));
        } else {
          const appsRes = await api.get('/applications/my');
          const appsList = appsRes.data.data || [];
          setApplications(appsList);
          setStats({
            totalApplied: appsList.length,
            applied: appsList.filter(a => a.status === 'APPLIED').length,
            shortlisted: appsList.filter(a => a.status === 'SHORTLISTED').length,
            rejected: appsList.filter(a => a.status === 'REJECTED').length,
          });
          const jobsRes = await api.get('/jobs?search=').catch(() => ({ data: { data: [] } }));
          setRecentJobs((jobsRes.data.data || []).slice(0, 5));
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, isRecruiter]);

  if (loading) {
    return <div className="container"><div className="page-header"><h1>Loading dashboard…</h1></div></div>;
  }

  const seekerCards = [
    { label: 'Applied', value: stats.applied || 0, cls: 'sc-1', icon: '📝' },
    { label: 'Shortlisted', value: stats.shortlisted || 0, cls: 'sc-2', icon: '⭐' },
    { label: 'Rejected', value: stats.rejected || 0, cls: 'sc-6', icon: '❌' },
  ];

  const recruiterCards = [
    { label: 'Jobs posted', value: stats.totalJobs || 0, cls: 'sc-1', icon: '💼' },
    { label: 'Applications', value: stats.totalApps || 0, cls: 'sc-5', icon: '📋' },
    { label: 'Shortlisted', value: stats.shortlisted || 0, cls: 'sc-2', icon: '⭐' },
    { label: 'Rejected', value: stats.rejected || 0, cls: 'sc-6', icon: '❌' },
  ];

  const cards = isRecruiter() ? recruiterCards : seekerCards;

  return (
    <div className="container">
      <div className="page-header" style={{display:'flex', justifyContent:'space-between', alignItems:'flex-end', flexWrap:'wrap', gap:'1rem'}}>
        <div>
          <p style={{marginBottom:'0.5rem', fontWeight:'600', color:'var(--primary)'}}>
            {isRecruiter() ? '🏢 Recruiter dashboard' : '🎓 Job Seeker dashboard'}
          </p>
          <h1 style={{margin:0}}>
            Welcome back, {user?.username?.charAt(0).toUpperCase() + (user?.username?.slice(1) || '')} 👋
          </h1>
          <p>{new Date().toLocaleDateString('en-US', {weekday:'long', year:'numeric', month:'long', day:'numeric'})}</p>
        </div>
        <div style={{display:'flex', gap:'0.75rem', flexWrap:'wrap'}}>
          {isRecruiter() ? (
            <Link to="/jobs" className="btn btn-primary btn-sm" style={{width:'auto'}}>+ Post new job</Link>
          ) : (
            <Link to="/jobs" className="btn btn-primary btn-sm" style={{width:'auto'}}>🔍 Browse jobs</Link>
          )}
        </div>
      </div>

      <div className="dashboard-grid">
        {cards.map((c, i) => (
          <div key={i} className={`stat-card ${c.cls}`}>
            <div style={{fontSize:'1.5rem', marginBottom:'0.75rem'}}>{c.icon}</div>
            <div className="label">{c.label}</div>
            <div className="value">{c.value}</div>
          </div>
        ))}
      </div>

      <div style={{display:'grid', gridTemplateColumns:'2fr 1fr', gap:'1.5rem', marginTop:'2rem'}}>
        <div className="profile-section">
          <h3>
            {isRecruiter() ? '📋 Recent applicants' : '💼 Latest job openings'}
          </h3>
          {(isRecruiter() ? applications : recentJobs)?.length === 0 ? (
            <div className="empty-state" style={{padding:'2.5rem 1rem'}}>
              <div className="big-emoji">{isRecruiter() ? '📭' : '💭'}</div>
              <h3>{isRecruiter() ? 'No applicants yet' : 'No recent jobs to show'}</h3>
              <p>
                {isRecruiter()
                  ? 'Post a job opening to start receiving applications from qualified candidates.'
                  : 'Browse all open positions to discover your next opportunity.'}
              </p>
              <Link to="/jobs" className="btn btn-primary btn-sm" style={{width:'auto'}}>
                {isRecruiter() ? '+ Post a job' : '🔍 Browse all jobs'}
              </Link>
            </div>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
              {(isRecruiter() ? applications : recentJobs)?.slice(0, 6).map(item => (
                <div key={isRecruiter() ? item.applicationId : item.jobId} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'1rem 1.25rem', borderRadius:'14px', background:'#f8fafc', border:'1px solid var(--gray-200)', transition:'var(--transition)'}}
                     onMouseEnter={(e) => { e.currentTarget.style.background='white'; e.currentTarget.style.boxShadow='var(--shadow-md)'; e.currentTarget.style.transform='translateY(-2px)';}}
                     onMouseLeave={(e) => { e.currentTarget.style.background='#f8fafc'; e.currentTarget.style.boxShadow='none'; e.currentTarget.style.transform='none';}}>
                  <div style={{display:'flex', alignItems:'center', gap:'1rem'}}>
                    <div style={{width:'44px', height:'44px', borderRadius:'12px', background:'linear-gradient(135deg,#6366f1,#ec4899)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.25rem', color:'white'}}>
                      {isRecruiter() ? '👤' : '💼'}
                    </div>
                    <div>
                      <div style={{fontWeight:'700', color:'var(--dark)'}}>
                        {isRecruiter() ? item.applicant?.name || `Applicant #${item.userId}` : item.title}
                      </div>
                      <div style={{fontSize:'0.85rem', color:'var(--gray-400)'}}>
                        {isRecruiter()
                          ? `Applied for Job #${item.jobId}${item.job?.title ? ` · ${item.job.title}` : ''}`
                          : `${item.company}${item.location ? ` · ${item.location}` : ''}`}
                      </div>
                    </div>
                  </div>
                  {isRecruiter() ? (
                    <span className={`status-badge status-${item.status}`}>{item.status}</span>
                  ) : (
                    <Link to={`/jobs/${item.jobId}`} className="btn btn-secondary btn-sm" style={{width:'auto'}}>View →</Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="profile-section">
          <h3>⚡ Quick actions</h3>
          <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>
            {isRecruiter() ? (
              <>
                <Link to="/jobs" className="btn btn-secondary" style={{justifyContent:'flex-start'}}>➕ Post a new job</Link>
                <Link to="/my-jobs" className="btn btn-secondary" style={{justifyContent:'flex-start'}}>📋 Manage my posted jobs</Link>
                <Link to="/jobs" className="btn btn-secondary" style={{justifyContent:'flex-start'}}>🔍 Browse all listings</Link>
                <Link to="/profile" className="btn btn-secondary" style={{justifyContent:'flex-start'}}>👤 View my profile</Link>
              </>
            ) : (
              <>
                <Link to="/profile" className="btn btn-secondary" style={{justifyContent:'flex-start'}}>✏️ Edit my profile</Link>
                <Link to="/jobs" className="btn btn-secondary" style={{justifyContent:'flex-start'}}>🔍 Search & apply to jobs</Link>
                <Link to="/my-applications" className="btn btn-secondary" style={{justifyContent:'flex-start'}}>📊 Track my applications</Link>
                <Link to={`/profiles/${user.userId}`} className="btn btn-secondary" style={{justifyContent:'flex-start'}}>🔗 Preview public profile</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
