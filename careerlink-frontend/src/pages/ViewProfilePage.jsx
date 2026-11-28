import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/api.js';

export default function ViewProfilePage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { isRecruiter, user } = useAuth();
  const recruiterAccount = isRecruiter();
  const isOwnProfile = user?.userId?.toString() === userId?.toString();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/profiles/${userId}`);
      setProfile(res.data.data);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('You are not authorized to view this profile');
      } else if (err.response?.status === 404) {
        setError('Profile not found');
      } else {
        setError('Failed to load profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadResume = async () => {
    try {
      const res = await api.get(`/profiles/resume/${userId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = profile.resumeFilename || 'resume';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download resume');
    }
  };

  const initials = profile?.name
    ? profile.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()
    : '👤';

  if (loading) return (
    <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
      <div className="big-emoji" style={{ animation: 'fadeIn 1s ease' }}>⏳</div>
      <p style={{ marginTop: '1rem', color: 'var(--gray-400)' }}>Loading profile…</p>
    </div>
  );

  if (error) return (
    <div className="container" style={{ maxWidth: '720px' }}>
      <button className="btn btn-secondary btn-sm" style={{ width: 'auto', marginBottom: '1.5rem' }} onClick={() => navigate(-1)}>
        ← Back
      </button>
      <div className="alert alert-error" style={{ padding: '1.5rem', textAlign: 'center' }}>
        <div className="big-emoji">🔒</div>
        <h3 style={{ marginTop: '1rem' }}>{error}</h3>
      </div>
    </div>
  );

  if (!profile) return (
    <div className="container">
      <button className="btn btn-secondary btn-sm" style={{ width: 'auto', marginBottom: '1.5rem' }} onClick={() => navigate(-1)}>
        ← Back
      </button>
      <div className="empty-state">
        <div className="big-emoji">🧐</div>
        <h3>Profile not found</h3>
        <p>This candidate hasn't set up a profile yet.</p>
      </div>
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

      <div className="profile-header-hero" style={{
        background: 'var(--gradient-hero)',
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
          top: '-80px',
          right: '-80px',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.18) 0%, transparent 65%)',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-60px',
          left: '-60px',
          width: '240px',
          height: '240px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(167,139,250,0.35) 0%, transparent 65%)',
        }} />
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: '1.75rem',
          flexWrap: 'wrap',
        }}>
          <div style={{
            width: '96px',
            height: '96px',
            borderRadius: '28px',
            background: 'linear-gradient(135deg,#fff 0%,#e0e7ff 100%)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.25rem',
            fontWeight: '800',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          }}>
            {initials}
          </div>
          <div style={{ flex: '1 1 300px' }}>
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
              {isOwnProfile
                ? (recruiterAccount ? '🏢 Your recruiter profile' : '👤 Your profile')
                : (recruiterAccount ? '🏢 Candidate profile' : '👤 Candidate profile')}
            </div>
            <h1 style={{ fontSize: '2.25rem', margin: 0, fontWeight: '800', letterSpacing: '-0.02em' }}>{profile.name}</h1>
            {profile.title && (
              <p style={{
                fontSize: '1.15rem',
                marginTop: '0.35rem',
                opacity: 0.92,
                fontWeight: '500',
                margin: '0.35rem 0 0 0',
              }}>
                🎯 {profile.title}
              </p>
            )}
          </div>
          {profile.resumeFilename && (
            <button className="btn btn-primary" onClick={handleDownloadResume} style={{
              background: 'white',
              color: 'var(--primary)',
              border: 'none',
              boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
            }}>
              ⬇️ Download Resume
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {profile.summary && (
            <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '4px',
                height: '100%',
                background: 'var(--gradient-accent)',
              }} />
              <div className="card-header">
                <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.4rem' }}>💫</span>
                  About
                </div>
              </div>
              <p style={{
                color: 'var(--gray-400)',
                lineHeight: 1.8,
                fontSize: '0.98rem',
                whiteSpace: 'pre-wrap',
                margin: 0,
              }}>
                {profile.summary}
              </p>
            </div>
          )}

          {profile.skills && profile.skills.length > 0 && (
            <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '4px',
                height: '100%',
                background: 'var(--gradient-success)',
              }} />
              <div className="card-header">
                <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.4rem' }}>🧠</span>
                  Skills <span style={{
                    marginLeft: 'auto',
                    fontSize: '0.8rem',
                    color: 'var(--gray-400)',
                    fontWeight: 600,
                  }}>{profile.skills.length} skills</span>
                </div>
              </div>
              <div className="skills-tags" style={{ marginTop: 0 }}>
                {profile.skills.map((s, i) => <span key={i} className="skill-tag">{s}</span>)}
              </div>
            </div>
          )}

          {profile.experience && (
            <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '4px',
                height: '100%',
                background: 'var(--gradient-primary)',
              }} />
              <div className="card-header">
                <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.4rem' }}>💼</span>
                  Experience
                </div>
              </div>
              <p style={{
                color: 'var(--gray-400)',
                lineHeight: 1.8,
                fontSize: '0.98rem',
                whiteSpace: 'pre-wrap',
                margin: 0,
              }}>
                {profile.experience}
              </p>
            </div>
          )}

          {profile.education && (
            <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '4px',
                height: '100%',
                background: 'var(--gradient-warning)',
              }} />
              <div className="card-header">
                <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '1.4rem' }}>🎓</span>
                  Education
                </div>
              </div>
              <p style={{
                color: 'var(--gray-400)',
                lineHeight: 1.8,
                fontSize: '0.98rem',
                whiteSpace: 'pre-wrap',
                margin: 0,
              }}>
                {profile.education}
              </p>
            </div>
          )}

          {!profile.summary && !profile.skills?.length && !profile.experience && !profile.education && (
            <div className="empty-state">
              <div className="big-emoji">📭</div>
              <h3>Profile details are empty</h3>
              <p>This candidate hasn't filled out their full profile yet.</p>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '6px',
              background: 'var(--gradient-primary)',
            }} />
            <div className="card-header">
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.4rem' }}>📊</span>
                Quick stats
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.5rem' }}>
              <div className="stat-card sc-1" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.25rem' }}>🧠</div>
                <div className="label" style={{ fontSize: '0.75rem' }}>Skills</div>
                <div className="value" style={{ fontSize: '1.5rem' }}>{profile.skills?.length || 0}</div>
              </div>
              <div className="stat-card sc-2" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.25rem' }}>{profile.title ? '✅' : '📝'}</div>
                <div className="label" style={{ fontSize: '0.75rem' }}>Title</div>
                <div className="value" style={{ fontSize: '1.5rem' }}>{profile.title ? 'Y' : '—'}</div>
              </div>
              <div className="stat-card sc-3" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.25rem' }}>{profile.summary ? '✅' : '📝'}</div>
                <div className="label" style={{ fontSize: '0.75rem' }}>Summary</div>
                <div className="value" style={{ fontSize: '1.5rem' }}>{profile.summary ? 'Y' : '—'}</div>
              </div>
              {!recruiterAccount && (
                <div className="stat-card sc-4" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.25rem' }}>{profile.resumeFilename ? '✅' : '📄'}</div>
                  <div className="label" style={{ fontSize: '0.75rem' }}>Resume</div>
                  <div className="value" style={{ fontSize: '1.5rem' }}>{profile.resumeFilename ? 'Y' : '—'}</div>
                </div>
              )}
            </div>
          </div>

          {profile.resumeFilename && (
            <div className="card" style={{
              background: 'linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%)',
              border: '1px solid #a7f3d0',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute',
                top: '-30px',
                right: '-30px',
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, transparent 70%)',
              }} />
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                marginBottom: '1rem',
              }}>
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '16px',
                  background: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.6rem',
                  boxShadow: '0 8px 20px rgba(16,185,129,0.15)',
                }}>
                  📄
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '800', color: '#065f46' }}>Resume on file</div>
                  <div style={{ fontSize: '0.8rem', color: '#047857', fontWeight: 500, marginTop: '2px' }}>
                    {profile.resumeFilename}
                  </div>
                </div>
              </div>
              <button
                className="btn btn-primary"
                onClick={handleDownloadResume}
                style={{
                  background: 'linear-gradient(135deg,#10b981,#059669)',
                  color: 'white',
                  width: '100%',
                }}
              >
                ⬇️ Download Resume
              </button>
            </div>
          )}

          <div className="card" style={{
            background: 'linear-gradient(135deg,#fef3c7 0%,#fde68a 100%)',
            border: '1px solid #fcd34d',
          }}>
            <h3 style={{ marginTop: 0, color: '#92400e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>💡</span> Profile quick tips
            </h3>
            {recruiterAccount ? (
              <ul style={{ color: '#78350f', paddingLeft: '1.2rem', lineHeight: 2, fontSize: '0.9rem', margin: 0 }}>
                <li>Keep your company name and role up to date</li>
                <li>A clear description helps candidates apply with confidence</li>
                <li>This profile is shown as the contact on your job listings</li>
              </ul>
            ) : (
              <ul style={{ color: '#78350f', paddingLeft: '1.2rem', lineHeight: 2, fontSize: '0.9rem', margin: 0 }}>
                <li>Strong titles get more recruiter clicks</li>
                <li>5-10 skills improve match scoring</li>
                <li>Summaries with metrics shine brightest</li>
                <li>Always attach an ATS-friendly PDF resume</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
