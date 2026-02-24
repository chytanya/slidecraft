import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, Lock, Eye } from 'lucide-react';
import { presentationsAPI } from '../utils/api';
import useAuthStore from '../store/authStore';

export default function SharedView() {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();
  const [presentation, setPresentation] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPresentation();
  }, [id]);

  const loadPresentation = async () => {
    try {
      const res = await presentationsAPI.get(id);
      if (!res.data.is_public) {
        setError('This presentation is private');
      } else {
        setPresentation(res.data);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError('This presentation is private or you do not have access');
      } else {
        setError('Presentation not found');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight') setCurrentSlide(s => Math.min((presentation?.slides?.length || 1) - 1, s + 1));
      if (e.key === 'ArrowLeft') setCurrentSlide(s => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [presentation?.slides?.length]);

  if (loading) return (
    <div className="loading-overlay">
      <div className="spinner spinner-lg" />
    </div>
  );

  if (error) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <Lock size={48} color="var(--text-muted)" style={{ marginBottom: 16 }} />
        <h2 style={{ marginBottom: 12 }}>{error}</h2>
        {!isAuthenticated ? (
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Sign in to access presentations shared with you</p>
        ) : null}
        <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn btn-primary">
          {isAuthenticated ? 'Go to dashboard' : 'Sign in'}
        </Link>
      </div>
    </div>
  );

  const slides = presentation.slides || [];
  const slide = slides[currentSlide];

  return (
    <div style={{ minHeight: '100vh', background: '#000', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{
        height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', background: 'rgba(8,8,17,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} color="#6366f1" />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16 }}>
              Slide<span className="gradient-text">Craft</span>
            </span>
          </div>
          <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.15)' }} />
          <span style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>
            {presentation.title}
          </span>
          <span className="badge" style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.4)', fontSize: 10 }}>
            <Eye size={9} /> Viewing
          </span>
        </div>
        <Link to="/register" className="btn btn-primary btn-sm" style={{ gap: 6 }}>
          <Sparkles size={12} /> Create your own
        </Link>
      </div>

      {/* Slide viewer */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 52, paddingBottom: 60 }}>
        <div style={{ width: '100%', maxWidth: '90vw' }}>
          {slide?.content ? (
            <div style={{
              width: '100%', aspectRatio: '16/9',
              borderRadius: 12, overflow: 'hidden',
              boxShadow: '0 40px 120px rgba(0,0,0,0.8)',
            }}>
              <iframe
                srcDoc={slide.content}
                style={{ width: '100%', height: '100%', border: 'none' }}
                sandbox="allow-same-origin allow-scripts"
                title={`Slide ${currentSlide + 1}`}
              />
            </div>
          ) : (
            <div style={{ aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', borderRadius: 12, color: 'var(--text-muted)' }}>
              Empty slide
            </div>
          )}
        </div>
      </div>

      {/* Bottom navigation */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(8,8,17,0.95)', borderTop: '1px solid rgba(255,255,255,0.06)',
        gap: 20,
      }}>
        {/* Slide strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              style={{
                width: idx === currentSlide ? 20 : 6,
                height: 6, borderRadius: 3,
                background: idx === currentSlide ? '#6366f1' : 'rgba(255,255,255,0.2)',
                border: 'none', cursor: 'pointer',
                transition: 'all 0.2s', padding: 0,
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            onClick={() => setCurrentSlide(s => Math.max(0, s - 1))}
            disabled={currentSlide === 0}
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white', opacity: currentSlide === 0 ? 0.3 : 1 }}
          >
            <ChevronLeft size={16} />
          </button>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', minWidth: 60, textAlign: 'center' }}>
            {currentSlide + 1} / {slides.length}
          </span>
          <button
            onClick={() => setCurrentSlide(s => Math.min(slides.length - 1, s + 1))}
            disabled={currentSlide === slides.length - 1}
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white', opacity: currentSlide === slides.length - 1 ? 0.3 : 1 }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
