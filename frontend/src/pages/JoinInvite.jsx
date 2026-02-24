import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Sparkles, Users, ArrowRight, Check } from 'lucide-react';
import { collaboratorsAPI } from '../utils/api';
import useAuthStore from '../store/authStore';

export default function JoinInvite() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadInvite();
  }, [token]);

  const loadInvite = async () => {
    try {
      const res = await collaboratorsAPI.getInvite(token);
      setInvite(res.data);
    } catch {
      setError('This invite link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="loading-overlay">
      <div className="spinner spinner-lg" />
    </div>
  );

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ textAlign: 'center', padding: 48, maxWidth: 440 }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔗</div>
        <h2 style={{ marginBottom: 12 }}>Invalid invite</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>{error}</p>
        <Link to="/" className="btn btn-primary">Go to SlideCraft</Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={20} color="white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22 }}>
              Slide<span className="gradient-text">Craft</span>
            </span>
          </Link>
        </div>

        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20,
            background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <Users size={28} color="#6366f1" />
          </div>

          <h2 style={{ marginBottom: 10 }}>You've been invited!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>
            <strong style={{ color: 'var(--text-primary)' }}>{invite?.owner_name}</strong> has invited you to{' '}
            {invite?.type === 'pending' ? 'collaborate on' : 'view'}:
          </p>
          <div style={{
            background: 'var(--bg-secondary)', borderRadius: 10, padding: '14px 18px',
            margin: '16px 0 28px', border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{invite?.presentation_title}</div>
            <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 4 }}>
              Permission: {invite?.permission}
            </div>
          </div>

          {invite?.type === 'pending' && !isAuthenticated ? (
            <div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>
                Create a free account to accept this invitation.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <Link to="/register" className="btn btn-primary">
                  Create account <ArrowRight size={15} />
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  Sign in
                </Link>
              </div>
            </div>
          ) : invite?.type === 'active' ? (
            <div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center',
                background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
                borderRadius: 8, padding: '10px 16px', marginBottom: 24,
              }}>
                <Check size={16} color="#10b981" />
                <span style={{ fontSize: 14, color: '#34d399' }}>You already have access!</span>
              </div>
              <Link
                to={isAuthenticated ? `/editor/${invite?.presentation_id}` : '/login'}
                className="btn btn-primary"
              >
                Open presentation <ArrowRight size={15} />
              </Link>
            </div>
          ) : isAuthenticated ? (
            <div>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>
                You're signed in and have been added to this presentation.
              </p>
              <Link to="/dashboard" className="btn btn-primary">
                Go to dashboard <ArrowRight size={15} />
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
