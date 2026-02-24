import { useState } from 'react';
import { MessageSquare, X, Send, Check, Trash2, Reply, ChevronDown, ChevronUp } from 'lucide-react';

function Avatar({ user, size = 'sm' }) {
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  const sizes = { sm: 28, md: 32 };
  const s = sizes[size];
  return (
    <div style={{
      width: s, height: s, borderRadius: '50%', flexShrink: 0,
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size === 'sm' ? 10 : 12, fontWeight: 700, color: 'white',
      overflow: 'hidden',
    }}>
      {user?.avatar_url ? (
        <img src={user.avatar_url} alt={initials} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : initials}
    </div>
  );
}

function CommentItem({ comment, onReply, onDelete, onResolve, currentUser, canEdit }) {
  const [expanded, setExpanded] = useState(true);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState('');

  const isAuthor = currentUser?.id === comment.user_id;
  const canDelete = isAuthor || canEdit;

  const handleReply = async () => {
    if (!replyText.trim()) return;
    await onReply(comment.id, replyText);
    setReplyText('');
    setReplying(false);
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  };

  return (
    <div style={{
      background: comment.resolved ? 'rgba(16,185,129,0.05)' : 'var(--bg-secondary)',
      border: `1px solid ${comment.resolved ? 'rgba(16,185,129,0.15)' : 'var(--border)'}`,
      borderRadius: 10, padding: '12px 14px', marginBottom: 8,
      opacity: comment.resolved ? 0.7 : 1,
    }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <Avatar user={comment.author} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{comment.author?.name || 'Unknown'}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{timeAgo(comment.created_at)}</span>
              {comment.resolved && <span className="badge badge-green" style={{ fontSize: 9, padding: '1px 6px' }}>Resolved</span>}
            </div>
            <div style={{ display: 'flex', gap: 2 }}>
              {canEdit && (
                <button
                  onClick={() => onResolve(comment.id, !comment.resolved)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 4,
                    color: comment.resolved ? 'var(--green)' : 'var(--text-muted)',
                  }}
                  title={comment.resolved ? 'Mark unresolved' : 'Mark resolved'}
                >
                  <Check size={13} />
                </button>
              )}
              {canDelete && (
                <button
                  onClick={() => onDelete(comment.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 4, color: 'var(--text-muted)' }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, wordBreak: 'break-word' }}>
            {comment.content}
          </p>

          {/* Actions */}
          {!comment.resolved && (
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {canEdit && (
                <button
                  onClick={() => setReplying(v => !v)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4,
                    padding: '2px 0',
                  }}
                >
                  <Reply size={11} /> Reply
                </button>
              )}
              {comment.replies?.length > 0 && (
                <button
                  onClick={() => setExpanded(v => !v)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 11, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 4,
                    padding: '2px 0',
                  }}
                >
                  {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                  {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                </button>
              )}
            </div>
          )}

          {/* Reply input */}
          {replying && (
            <div style={{ marginTop: 10, display: 'flex', gap: 6, alignItems: 'flex-end' }}>
              <textarea
                autoFocus
                className="form-input"
                style={{ minHeight: 60, fontSize: 12, flex: 1 }}
                placeholder="Write a reply..."
                value={replyText}
                onChange={e => setReplyText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleReply(); }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <button className="btn btn-primary btn-sm" onClick={handleReply} disabled={!replyText.trim()} style={{ padding: '6px 10px' }}>
                  <Send size={12} />
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setReplying(false)} style={{ padding: '6px 10px' }}>
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          {/* Replies */}
          {expanded && comment.replies?.length > 0 && (
            <div style={{ marginTop: 10, borderLeft: '2px solid var(--border)', paddingLeft: 12 }}>
              {comment.replies.map(reply => (
                <div key={reply.id} style={{ marginBottom: 8, display: 'flex', gap: 8 }}>
                  <Avatar user={reply.author} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <span style={{ fontSize: 11, fontWeight: 600 }}>{reply.author?.name}</span>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{timeAgo(reply.created_at)}</span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{reply.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommentPanel({ comments, currentSlide, onReply, onDelete, onClose, onResolve, currentUser, canEdit }) {
  const [filter, setFilter] = useState('slide'); // 'slide' | 'all' | 'unresolved'

  const filtered = comments.filter(c => {
    if (filter === 'slide') return c.slide_index === currentSlide && !c.parent_id;
    if (filter === 'unresolved') return !c.resolved && !c.parent_id;
    return !c.parent_id;
  });

  return (
    <div style={{
      width: 320, borderLeft: '1px solid var(--border)',
      background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column',
      flexShrink: 0, overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 16px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquare size={16} color="var(--accent)" />
          <span style={{ fontWeight: 600, fontSize: 14 }}>Comments</span>
          <span style={{
            background: 'var(--accent-light)', color: 'var(--accent)',
            borderRadius: '100px', padding: '2px 8px', fontSize: 11, fontWeight: 600,
          }}>{comments.length}</span>
        </div>
        <button className="modal-close" onClick={onClose}><X size={15} /></button>
      </div>

      {/* Filter tabs */}
      <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)' }}>
        <div className="tabs">
          {[
            { key: 'slide', label: 'This slide' },
            { key: 'all', label: 'All' },
            { key: 'unresolved', label: 'Open' },
          ].map(tab => (
            <button key={tab.key} className={`tab-btn ${filter === tab.key ? 'active' : ''}`}
              onClick={() => setFilter(tab.key)} style={{ fontSize: 12 }}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comments list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <MessageSquare size={28} color="var(--text-muted)" style={{ marginBottom: 10 }} />
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              {filter === 'slide' ? 'No comments on this slide' : 'No comments yet'}
            </p>
            {canEdit && filter === 'slide' && (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                Click "Add comment" and click on the slide to annotate
              </p>
            )}
          </div>
        ) : (
          filtered.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={onReply}
              onDelete={onDelete}
              onResolve={onResolve}
              currentUser={currentUser}
              canEdit={canEdit}
            />
          ))
        )}
      </div>
    </div>
  );
}
