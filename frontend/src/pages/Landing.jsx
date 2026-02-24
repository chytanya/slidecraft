import { Link } from 'react-router-dom';
import { Sparkles, Zap, Users, Palette, MessageSquare, ArrowRight, Play, ChevronRight } from 'lucide-react';

const features = [
  { icon: Sparkles, title: 'AI-Powered Generation', desc: 'Describe your topic and Claude AI creates stunning, professional slides in seconds.', color: '#6366f1' },
  { icon: Palette, title: 'Smart Theme System', desc: 'Upload any image, link, or presentation to extract and apply beautiful themes.', color: '#8b5cf6' },
  { icon: MessageSquare, title: 'Contextual Comments', desc: 'Pin comments to specific parts of any slide. Reply, resolve, collaborate.', color: '#06b6d4' },
  { icon: Users, title: 'Real-time Collaboration', desc: 'Invite teammates with granular permissions. Works even before they sign up.', color: '#10b981' },
  { icon: Zap, title: 'Instant Editing', desc: 'Click any element and describe what to change. AI makes it happen instantly.', color: '#f59e0b' },
];

const stats = [
  { value: '10s', label: 'To generate a deck' },
  { value: '100%', label: 'AI-powered' },
  { value: '∞', label: 'Theme possibilities' },
];

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', overflow: 'hidden' }}>
      {/* Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(8,8,17,0.8)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Sparkles size={18} color="white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 20 }}>
              Slide<span className="gradient-text">Craft</span>
            </span>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link to="/login" className="btn btn-ghost">Sign in</Link>
            <Link to="/register" className="btn btn-primary">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        paddingTop: 140, paddingBottom: 100, position: 'relative', overflow: 'hidden',
      }}>
        {/* Background glows */}
        <div style={{
          position: 'absolute', top: '10%', left: '20%', width: 600, height: 600,
          background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '30%', right: '10%', width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
          borderRadius: '50%', pointerEvents: 'none',
        }} />

        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
            <div className="badge badge-accent" style={{ padding: '6px 14px', fontSize: 12 }}>
              <Sparkles size={12} /> Powered by Claude AI
            </div>
          </div>

          <h1 style={{
            fontSize: 'clamp(3rem, 6vw, 5.5rem)',
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            marginBottom: 28,
            fontFamily: 'var(--font-display)',
          }}>
            Presentations that<br />
            <span className="gradient-text">write themselves</span>
          </h1>

          <p style={{
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            color: 'var(--text-secondary)',
            maxWidth: 580, margin: '0 auto 48px',
            lineHeight: 1.7,
          }}>
            Describe your idea. Choose a theme. Watch Claude AI craft beautiful,
            professional presentations in seconds — not hours.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 80 }}>
            <Link to="/register" className="btn btn-primary btn-xl" style={{ minWidth: 200 }}>
              Start Creating Free <ArrowRight size={20} />
            </Link>
            <button className="btn btn-secondary btn-xl" style={{ gap: 10, minWidth: 180 }}>
              <Play size={16} style={{ fill: 'currentColor' }} /> Watch Demo
            </button>
          </div>

          {/* Stats */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: 64, flexWrap: 'wrap',
          }}>
            {stats.map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800,
                  fontFamily: 'var(--font-display)',
                  background: 'var(--gradient)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>{stat.value}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preview mockup */}
      <section style={{ padding: '0 0 100px' }}>
        <div className="container">
          <div style={{
            borderRadius: 24, overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'var(--bg-card)',
            boxShadow: '0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.1)',
            position: 'relative',
          }}>
            {/* Window chrome */}
            <div style={{
              background: 'var(--bg-secondary)',
              padding: '12px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              {['#ff5f57','#febc2e','#28c840'].map(c => (
                <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }} />
              ))}
              <div style={{
                flex: 1, height: 28, background: 'var(--bg-tertiary)',
                borderRadius: 8, margin: '0 12px',
                display: 'flex', alignItems: 'center', paddingLeft: 12,
              }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>slidecraft.app/editor/abc123</span>
              </div>
            </div>
            {/* App mockup */}
            <div style={{
              display: 'grid', gridTemplateColumns: '220px 1fr 280px', height: 480,
            }}>
              {/* Sidebar */}
              <div style={{ borderRight: '1px solid var(--border)', padding: 16, overflow: 'hidden' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Slides</div>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{
                    height: 60, borderRadius: 8, marginBottom: 8,
                    background: i === 2 ? 'rgba(99,102,241,0.2)' : 'var(--bg-secondary)',
                    border: i === 2 ? '1px solid rgba(99,102,241,0.5)' : '1px solid var(--border)',
                    display: 'flex', alignItems: 'center', paddingLeft: 10, gap: 8,
                  }}>
                    <div style={{ width: 24, height: 16, borderRadius: 4, background: `linear-gradient(135deg, hsl(${i * 40 + 200}, 60%, 50%), hsl(${i * 40 + 260}, 70%, 60%))` }} />
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Slide {i}</div>
                  </div>
                ))}
              </div>
              {/* Main area */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg-tertiary)' }}>
                <div style={{
                  width: '100%', aspectRatio: '16/9',
                  background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                  borderRadius: 12, border: '1px solid rgba(99,102,241,0.3)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 50%, rgba(99,102,241,0.3), transparent 60%)' }} />
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'white', fontFamily: 'var(--font-display)', position: 'relative', textAlign: 'center', padding: 20 }}>The Future of AI</div>
                  <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', position: 'relative' }}>A Strategic Overview</div>
                  {/* Comment pin */}
                  <div style={{
                    position: 'absolute', top: '30%', right: '20%',
                    width: 24, height: 24, borderRadius: '50%',
                    background: 'var(--gradient)', border: '2px solid white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: 700, color: 'white',
                    boxShadow: '0 4px 12px rgba(99,102,241,0.6)',
                  }}>1</div>
                </div>
              </div>
              {/* Comment panel */}
              <div style={{ borderLeft: '1px solid var(--border)', padding: 16, overflow: 'hidden' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Comments</div>
                <div style={{
                  background: 'var(--bg-secondary)', borderRadius: 10,
                  padding: 12, border: '1px solid var(--border)',
                }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
                    <div className="avatar avatar-sm" style={{ width: 24, height: 24, fontSize: 10 }}>JD</div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>Jane D.</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>Can we make the title bigger?</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginLeft: 32 }}>
                    <div className="avatar avatar-sm" style={{ width: 24, height: 24, fontSize: 10, background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)' }}>AI</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', background: 'var(--bg-tertiary)', padding: '6px 10px', borderRadius: 8 }}>
                      Made it 40% larger ✓
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 0 100px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ marginBottom: 16 }}>Everything you need to<br /><span className="gradient-text">present like a pro</span></h2>
            <p style={{ maxWidth: 480, margin: '0 auto', color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
              From AI generation to real-time collaboration — SlideCraft has every feature teams need.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="card" style={{
                padding: 28, cursor: 'default',
                background: 'linear-gradient(135deg, var(--bg-card), rgba(20,20,36,0.5))',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: `${color}20`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                }}>
                  <Icon size={22} color={color} />
                </div>
                <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>{title}</h3>
                <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 0 120px' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))',
            border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 32, padding: '80px 40px',
            position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -80, left: '50%', transform: 'translateX(-50%)',
              width: 400, height: 400,
              background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)',
              borderRadius: '50%', pointerEvents: 'none',
            }} />
            <div style={{ position: 'relative' }}>
              <h2 style={{ marginBottom: 20 }}>
                Ready to create your first<br /><span className="gradient-text">AI presentation?</span>
              </h2>
              <p style={{ marginBottom: 40, color: 'var(--text-secondary)', maxWidth: 440, margin: '0 auto 40px', fontSize: '1.05rem' }}>
                Join thousands of teams creating better presentations with AI. No credit card required.
              </p>
              <Link to="/register" className="btn btn-primary btn-xl">
                Start for free <ChevronRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '32px 0',
        textAlign: 'center',
      }}>
        <div className="container">
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            © 2026 SlideCraft. Built with Claude AI by Anthropic.
          </p>
        </div>
      </footer>
    </div>
  );
}
