import { useState, useEffect } from 'react';
import { X, Users, Copy, Check, Trash2, ChevronDown, Globe, Lock, UserPlus, Mail } from 'lucide-react';
import { collaboratorsAPI, presentationsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const PERMISSIONS = [
  { value: 'view', label: 'Can view', desc: 'View slides only' },
  { value: 'comment', label: 'Can comment', desc: 'View and leave comments' },
  { value: 'edit', label: 'Can edit', desc: 'Full edit access' },
];

export default function ShareModal({ presentationId, onClose }) {
  const [collaborators, setCollaborators] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    loadCollaborators();
  }, []);

  const loadCollaborators = async () => {
    try {
      const [collabRes] = await Promise.all([
        collaboratorsAPI.list(presentationId),
      ]);
      setCollaborators(collabRes.data.collaborators || []);
      setPendingInvites(collabRes.data.pending_invites || []);
    } catch {
      toast.error('Failed to load collaborators');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setInviting(true);
    try {
      const res = await collaboratorsAPI.invite(presentationId, { email: email.trim(), permission });
      toast.success(res.data.status === 'pending'
        ? `Invite sent to ${email}. They'll get access when they sign up!`
        : `${email} added as collaborator`
      );
      setEmail('');
      await loadCollaborators();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to invite');
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (collabId) => {
    try {
      await collaboratorsAPI.remove(presentationId, collabId);
      setCollaborators(c => c.filter(x => x.id !== collabId));
      toast.success('Collaborator removed');
    } catch {
      toast.error('Failed to remove collaborator');
    }
  };

  const handlePermissionChange = async (collabId, newPermission) => {
    try {
      await collaboratorsAPI.update(presentationId, collabId, { permission: newPermission });
      setCollaborators(c => c.map(x => x.id === collabId ? { ...x, permission: newPermission } : x));
    } catch {
      toast.error('Failed to update permission');
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Link copied!');
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={20} color="var(--accent)" />
            <span className="modal-title">Share presentation</span>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Invite form */}
        <form onSubmit={handleInvite} style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Invite people</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="email" className="form-input" style={{ flex: 1 }}
              placeholder="Enter email address..."
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 130, flexShrink: 0 }}
              value={permission}
              onChange={e => setPermission(e.target.value)}
            >
              {PERMISSIONS.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!email.trim() || inviting} style={{ flexShrink: 0 }}>
              {inviting ? <div className="spinner" /> : <UserPlus size={14} />}
            </button>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
            If the person doesn't have an account, they'll receive an invite and get access when they sign up.
          </p>
        </form>

        {/* Collaborators list */}
        {!loading && (collaborators.length > 0 || pendingInvites.length > 0) && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--text-secondary)' }}>
              {collaborators.length + pendingInvites.length} {collaborators.length + pendingInvites.length === 1 ? 'person' : 'people'} with access
            </div>

            {collaborators.map(c => (
              <div key={c.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 0', borderBottom: '1px solid var(--border)',
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, color: 'white', flexShrink: 0,
                }}>
                  {(c.name || c.invited_email || '?')[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.name || c.invited_email}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.user_email || c.invited_email}</div>
                </div>
                <select
                  className="form-select"
                  value={c.permission}
                  onChange={e => handlePermissionChange(c.id, e.target.value)}
                  style={{ width: 120, fontSize: 12, padding: '4px 28px 4px 8px' }}
                >
                  {PERMISSIONS.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
                <button onClick={() => handleRemove(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}

            {pendingInvites.map(inv => (
              <div key={inv.id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 0', borderBottom: '1px solid var(--border)',
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'var(--bg-tertiary)', border: '1px dashed var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Mail size={14} color="var(--text-muted)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {inv.email}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--yellow)' }}>Pending signup</span>
                  </div>
                </div>
                <span className="badge badge-yellow" style={{ fontSize: 10 }}>{inv.permission}</span>
              </div>
            ))}
          </div>
        )}

        {/* Copy link */}
        <div style={{
          background: 'var(--bg-secondary)', borderRadius: 10, padding: '14px 16px',
          display: 'flex', alignItems: 'center', gap: 12,
          border: '1px solid var(--border)',
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>Copy link</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Share this link with people who have access</div>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={copyLink}
            style={{ gap: 6, flexShrink: 0 }}
          >
            {copied ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy link</>}
          </button>
        </div>
      </div>
    </div>
  );
}
