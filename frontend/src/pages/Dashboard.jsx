import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Sparkles, Clock, Users, MessageSquare, MoreVertical,
  Trash2, Edit2, Copy, Search, ChevronDown, PresentationIcon,
  TrendingUp, Layers
} from 'lucide-react';
import { presentationsAPI } from '../utils/api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import GenerationWizard from '../components/GenerationWizard';

function PresentationCard({ presentation, isOwner, onDelete, onClick }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const slideCount = presentation.slides?.length || 0;
  const updatedAt = new Date(presentation.updated_at);
  const timeAgo = getTimeAgo(updatedAt);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!confirm('Delete this presentation? This cannot be undone.')) return;
    try {
      await presentationsAPI.delete(presentation.id);
      onDelete(presentation.id);
      toast.success('Presentation deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
        transition: 'all 0.2s', position: 'relative',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      {/* Thumbnail */}
      <div style={{
        height: 160, background: 'linear-gradient(135deg, #12122a, #1a1a40)',
        position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(circle at 30% 50%, ${presentation.theme?.primaryColor || '#6366f1'}20 0%, transparent 70%)`,
        }} />
        {slideCount > 0 ? (
          <div style={{
            width: '75%', aspectRatio: '16/9',
            background: presentation.theme?.backgroundColor || '#0f0f1a',
            borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: 500,
            position: 'relative',
          }}>
            <Layers size={24} color="rgba(255,255,255,0.2)" />
          </div>
        ) : (
          <PresentationIcon size={40} color="rgba(255,255,255,0.15)" />
        )}
        {!isOwner && (
          <div className="badge badge-accent" style={{ position: 'absolute', top: 10, left: 10, fontSize: 10 }}>
            Shared
          </div>
        )}
        {/* Slide count badge */}
        <div style={{
          position: 'absolute', bottom: 10, right: 10,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
          padding: '3px 8px', borderRadius: 6,
          fontSize: 11, color: 'rgba(255,255,255,0.7)',
        }}>
          {slideCount} slide{slideCount !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '16px 18px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{
              fontSize: 15, fontWeight: 600, marginBottom: 4,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{presentation.title}</h3>
            {presentation.description && (
              <p style={{
                fontSize: 12, color: 'var(--text-muted)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{presentation.description}</p>
            )}
          </div>
          {isOwner && (
            <div style={{ position: 'relative', flexShrink: 0 }} onClick={e => { e.stopPropagation(); setMenuOpen(v => !v); }}>
              <button
                className="btn btn-ghost btn-sm"
                style={{ padding: '4px 6px', color: 'var(--text-muted)' }}
              >
                <MoreVertical size={15} />
              </button>
              {menuOpen && (
                <div className="dropdown animate-slideDown" style={{ right: 0, top: 'calc(100% + 4px)', minWidth: 160 }}>
                  <button className="dropdown-item" onClick={(e) => { e.stopPropagation(); setMenuOpen(false); }}>
                    <Edit2 size={14} /> Rename
                  </button>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleDelete}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
            <Clock size={11} /> {timeAgo}
          </span>
          {(presentation.comment_count > 0) && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
              <MessageSquare size={11} /> {presentation.comment_count}
            </span>
          )}
          {(presentation.collaborator_count > 0) && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)' }}>
              <Users size={11} /> {presentation.collaborator_count}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function getTimeAgo(date) {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [presentations, setPresentations] = useState({ owned: [], shared: [] });
  const [loading, setLoading] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    loadPresentations();
  }, []);

  const loadPresentations = async () => {
    try {
      const res = await presentationsAPI.list();
      setPresentations(res.data);
    } catch {
      toast.error('Failed to load presentations');
    } finally {
      setLoading(false);
    }
  };

  const handleCreated = (presentation) => {
    setPresentations(p => ({ ...p, owned: [presentation, ...p.owned] }));
    setShowWizard(false);
    navigate(`/editor/${presentation.id}`);
  };

  const handleDelete = (id) => {
    setPresentations(p => ({
      ...p,
      owned: p.owned.filter(x => x.id !== id),
    }));
  };

  const allPresentations = [
    ...presentations.owned.map(p => ({ ...p, isOwner: true })),
    ...presentations.shared.map(p => ({ ...p, isOwner: false })),
  ];

  const filtered = allPresentations.filter(p => {
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeTab === 'owned') return p.isOwner;
    if (activeTab === 'shared') return !p.isOwner;
    return true;
  });

  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="page" style={{ padding: '40px 0 80px' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginBottom: 6 }}>
              Good {getGreeting()}, <span className="gradient-text">{firstName}</span> 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {allPresentations.length > 0
                ? `You have ${presentations.owned.length} presentation${presentations.owned.length !== 1 ? 's' : ''}`
                : 'Create your first AI-powered presentation'}
            </p>
          </div>
          <button onClick={() => setShowWizard(true)} className="btn btn-primary">
            <Sparkles size={16} /> New Presentation
          </button>
        </div>

        {/* Stats bar (only if has presentations) */}
        {allPresentations.length > 0 && (
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32,
          }}>
            {[
              { label: 'Total', value: allPresentations.length, icon: Layers, color: '#6366f1' },
              { label: 'Shared with you', value: presentations.shared.length, icon: Users, color: '#06b6d4' },
              { label: 'Recent (7d)', value: presentations.owned.filter(p => Date.now() - new Date(p.created_at).getTime() < 7*24*60*60*1000).length, icon: TrendingUp, color: '#10b981' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card" style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={18} color={color} />
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{value}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        {allPresentations.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, gap: 16, flexWrap: 'wrap' }}>
            <div className="tabs" style={{ flex: 'none' }}>
              {[
                { key: 'all', label: 'All' },
                { key: 'owned', label: 'My Decks' },
                { key: 'shared', label: 'Shared' },
              ].map(tab => (
                <button key={tab.key} className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}>{tab.label}</button>
              ))}
            </div>
            <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
              <input
                className="form-input"
                style={{ paddingLeft: 36 }}
                placeholder="Search presentations..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-auto">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="skeleton" style={{ height: 260, borderRadius: 16 }} />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-auto">
            {filtered.map(p => (
              <PresentationCard
                key={p.id}
                presentation={p}
                isOwner={p.isOwner}
                onDelete={handleDelete}
                onClick={() => navigate(`/editor/${p.id}`)}
              />
            ))}
          </div>
        ) : allPresentations.length === 0 ? (
          <div className="empty-state">
            <div style={{ width: 120, height: 120, borderRadius: 32, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              <Sparkles size={48} color="#6366f1" />
            </div>
            <h3 style={{ fontSize: '1.4rem' }}>Your canvas awaits</h3>
            <p>Create your first AI-powered presentation. Describe a topic and watch the magic happen.</p>
            <button onClick={() => setShowWizard(true)} className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
              <Plus size={18} /> Create first presentation
            </button>
          </div>
        ) : (
          <div className="empty-state">
            <Search size={40} color="var(--text-muted)" />
            <p>No presentations match your search</p>
          </div>
        )}
      </div>

      {/* Generation Wizard Modal */}
      {showWizard && (
        <GenerationWizard
          onClose={() => setShowWizard(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
