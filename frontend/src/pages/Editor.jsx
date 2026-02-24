import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Sparkles, ChevronLeft, Play, Share2, MessageSquare, Wand2,
  Plus, Trash2, ChevronRight, X, Send, Check, RefreshCw,
  MoreVertical, Users, Eye, Lock, Globe, Download, Settings
} from 'lucide-react';
import { presentationsAPI, commentsAPI, collaboratorsAPI } from '../utils/api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import CommentPanel from '../components/CommentPanel';
import ShareModal from '../components/ShareModal';

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [presentation, setPresentation] = useState(null);
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showAIEdit, setShowAIEdit] = useState(false);
  const [aiInstruction, setAIInstruction] = useState('');
  const [aiLoading, setAILoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [isPresentMode, setIsPresentMode] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState('');
  const [placingComment, setPlacingComment] = useState(false);
  const [newCommentPos, setNewCommentPos] = useState(null);
  const [newCommentText, setNewCommentText] = useState('');
  const slideViewerRef = useRef(null);
  const saveTimeout = useRef(null);

  const isOwner = presentation?.user_id === user?.id;
  const myPermission = presentation?.my_permission || 'view';
  const canEdit = isOwner || myPermission === 'edit';
  const canComment = canEdit || myPermission === 'comment';

  useEffect(() => {
    loadPresentation();
  }, [id]);

  const loadPresentation = async () => {
    try {
      const [presRes, commentsRes] = await Promise.all([
        presentationsAPI.get(id),
        commentsAPI.list(id),
      ]);
      setPresentation(presRes.data);
      setSlides(presRes.data.slides || []);
      setTitleValue(presRes.data.title);
      setComments(commentsRes.data.comments || []);
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 404) {
        toast.error('Presentation not found or access denied');
        navigate('/dashboard');
      } else {
        toast.error('Failed to load presentation');
      }
    } finally {
      setLoading(false);
    }
  };

  const autoSave = useCallback((updatedSlides, updatedTitle) => {
    if (!canEdit) return;
    clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(async () => {
      setSaving(true);
      try {
        await presentationsAPI.update(id, {
          slides: updatedSlides,
          title: updatedTitle || titleValue,
        });
      } catch {
        toast.error('Auto-save failed');
      } finally {
        setSaving(false);
      }
    }, 1500);
  }, [id, canEdit, titleValue]);

  const handleTitleSave = async () => {
    setEditingTitle(false);
    if (titleValue === presentation.title) return;
    try {
      await presentationsAPI.update(id, { title: titleValue });
      setPresentation(p => ({ ...p, title: titleValue }));
      toast.success('Title updated');
    } catch {
      toast.error('Failed to update title');
    }
  };

  const handleAIEdit = async () => {
    if (!aiInstruction.trim()) return;
    setAILoading(true);
    try {
      const res = await presentationsAPI.modifySlide(id, currentSlide, {
        instruction: aiInstruction,
      });
      const updatedSlides = [...slides];
      updatedSlides[currentSlide] = res.data.slide;
      setSlides(updatedSlides);
      setAIInstruction('');
      setShowAIEdit(false);
      toast.success('Slide updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'AI edit failed');
    } finally {
      setAILoading(false);
    }
  };

  const handleSlideClick = (e) => {
    if (!placingComment || !canComment) return;
    const rect = slideViewerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setNewCommentPos({ x, y });
    setPlacingComment(false);
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim() || !newCommentPos) return;
    try {
      const res = await commentsAPI.create(id, {
        slide_index: currentSlide,
        x_percent: newCommentPos.x,
        y_percent: newCommentPos.y,
        content: newCommentText,
      });
      setComments(c => [...c, res.data.comment]);
      setNewCommentText('');
      setNewCommentPos(null);
      setShowComments(true);
      toast.success('Comment added');
    } catch {
      toast.error('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentsAPI.delete(id, commentId);
      setComments(c => c.filter(x => x.id !== commentId));
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const handleReply = async (parentId, content) => {
    try {
      const res = await commentsAPI.create(id, {
        slide_index: currentSlide,
        content,
        parent_id: parentId,
      });
      setComments(c => c.map(comment =>
        comment.id === parentId
          ? { ...comment, replies: [...(comment.replies || []), res.data.comment] }
          : comment
      ));
    } catch {
      toast.error('Failed to add reply');
    }
  };

  const currentSlideComments = comments.filter(c => c.slide_index === currentSlide && !c.parent_id);

  if (loading) return (
    <div className="loading-overlay">
      <div className="flex flex-col items-center gap-4">
        <div className="spinner spinner-lg" />
        <p className="text-secondary text-sm">Loading presentation...</p>
      </div>
    </div>
  );

  if (isPresentMode) {
    return (
      <PresentationMode
        slides={slides}
        currentSlide={currentSlide}
        onSlideChange={setCurrentSlide}
        onExit={() => setIsPresentMode(false)}
      />
    );
  }

  const slide = slides[currentSlide];

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{
        height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', borderBottom: '1px solid var(--border)',
        background: 'rgba(8,8,17,0.95)', backdropFilter: 'blur(20px)',
        flexShrink: 0, gap: 12, zIndex: 100,
      }}>
        {/* Left */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
          <Link to="/dashboard" className="btn btn-ghost btn-sm" style={{ gap: 6, flexShrink: 0 }}>
            <ChevronLeft size={15} /> Back
          </Link>
          <div style={{ width: 1, height: 20, background: 'var(--border)' }} />
          {editingTitle ? (
            <input
              autoFocus
              value={titleValue}
              onChange={e => setTitleValue(e.target.value)}
              onBlur={handleTitleSave}
              onKeyDown={e => { if (e.key === 'Enter') handleTitleSave(); if (e.key === 'Escape') { setEditingTitle(false); setTitleValue(presentation.title); } }}
              style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--accent)',
                borderRadius: 6, padding: '4px 10px', fontSize: 14, fontWeight: 600,
                color: 'var(--text-primary)', minWidth: 200, maxWidth: 400,
              }}
            />
          ) : (
            <button
              onClick={() => canEdit && setEditingTitle(true)}
              style={{
                background: 'none', border: 'none', cursor: canEdit ? 'pointer' : 'default',
                fontSize: 14, fontWeight: 600, color: 'var(--text-primary)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                maxWidth: 300, padding: '4px 6px', borderRadius: 6,
                ':hover': { background: 'var(--bg-secondary)' },
              }}
            >
              {titleValue}
            </button>
          )}
          {saving && <div className="spinner" style={{ flexShrink: 0 }} />}
          {!canEdit && <span className="badge badge-yellow" style={{ flexShrink: 0 }}><Eye size={10} /> View only</span>}
        </div>

        {/* Center - slide nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setCurrentSlide(s => Math.max(0, s - 1))}
            disabled={currentSlide === 0}
          >
            <ChevronLeft size={15} />
          </button>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', minWidth: 70, textAlign: 'center' }}>
            {currentSlide + 1} / {slides.length}
          </span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setCurrentSlide(s => Math.min(slides.length - 1, s + 1))}
            disabled={currentSlide === slides.length - 1}
          >
            <ChevronRight size={15} />
          </button>
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'flex-end' }}>
          {canComment && (
            <button
              className={`btn btn-sm ${showComments ? 'btn-secondary' : 'btn-ghost'}`}
              onClick={() => setShowComments(v => !v)}
              style={{ gap: 6, position: 'relative' }}
            >
              <MessageSquare size={14} />
              Comments
              {comments.length > 0 && (
                <span style={{
                  position: 'absolute', top: -4, right: -4,
                  width: 16, height: 16, borderRadius: '50%',
                  background: 'var(--accent)', fontSize: 9, fontWeight: 700, color: 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {comments.length > 9 ? '9+' : comments.length}
                </span>
              )}
            </button>
          )}
          {isOwner && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShowShare(true)} style={{ gap: 6 }}>
              <Share2 size={14} /> Share
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => setIsPresentMode(true)} style={{ gap: 6 }}>
            <Play size={14} /> Present
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Slide panel (left) */}
        <div style={{
          width: 220, borderRight: '1px solid var(--border)',
          background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column',
          overflow: 'hidden', flexShrink: 0,
        }}>
          <div style={{ padding: '12px 12px 8px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {slides.length} Slides
            </span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {slides.map((slide, idx) => (
              <div
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                style={{
                  marginBottom: 8, borderRadius: 10, overflow: 'hidden',
                  border: '2px solid',
                  borderColor: idx === currentSlide ? 'var(--accent)' : 'var(--border)',
                  cursor: 'pointer', transition: 'all 0.15s',
                  boxShadow: idx === currentSlide ? '0 0 0 1px var(--accent)' : 'none',
                }}
              >
                <div style={{ padding: '4px 8px 2px', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>{idx + 1}</span>
                  {comments.filter(c => c.slide_index === idx).length > 0 && (
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)' }} />
                  )}
                </div>
                <div
                  style={{
                    aspectRatio: '16/9', background: presentation?.theme?.backgroundColor || '#0f0f1a',
                    overflow: 'hidden', position: 'relative',
                  }}
                >
                  {slide.content ? (
                    <iframe
                      srcDoc={slide.content}
                      style={{ width: '400%', height: '400%', transform: 'scale(0.25)', transformOrigin: 'top left', border: 'none', pointerEvents: 'none' }}
                      sandbox="allow-same-origin"
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,255,255,0.2)', fontSize: 12 }}>
                      Empty
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main slide viewer */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: 24, background: 'var(--bg-tertiary)', overflow: 'hidden', position: 'relative',
        }}>
          {/* Slide container */}
          <div style={{ width: '100%', maxWidth: 960, position: 'relative' }}>
            {/* Comment mode banner */}
            {placingComment && (
              <div style={{
                position: 'absolute', top: -40, left: 0, right: 0,
                background: 'var(--accent)', borderRadius: 8, padding: '6px 14px',
                display: 'flex', alignItems: 'center', gap: 8, zIndex: 20,
                fontSize: 13, fontWeight: 500, color: 'white',
              }}>
                <MessageSquare size={14} /> Click anywhere on the slide to place a comment
                <button onClick={() => setPlacingComment(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'white', marginLeft: 'auto' }}>
                  <X size={14} />
                </button>
              </div>
            )}

            {/* The slide */}
            <div
              ref={slideViewerRef}
              style={{
                width: '100%', aspectRatio: '16/9',
                borderRadius: 12, overflow: 'hidden',
                border: '1px solid var(--border)',
                boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
                position: 'relative',
                cursor: placingComment ? 'crosshair' : 'default',
              }}
              onClick={handleSlideClick}
            >
              {slide?.content ? (
                <iframe
                  key={`${id}-${currentSlide}-${slide.content.length}`}
                  srcDoc={slide.content}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  sandbox="allow-same-origin allow-scripts"
                  title={`Slide ${currentSlide + 1}`}
                />
              ) : (
                <div style={{
                  width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)',
                  gap: 16,
                }}>
                  <Sparkles size={40} color="var(--text-muted)" />
                  <p style={{ color: 'var(--text-muted)' }}>Empty slide</p>
                </div>
              )}

              {/* Comment pins */}
              {currentSlideComments.map((comment, idx) => (
                <div
                  key={comment.id}
                  className="comment-pin"
                  style={{
                    left: `${comment.x_percent || 90}%`,
                    top: `${comment.y_percent || 10}%`,
                    background: comment.resolved ? '#10b981' : 'var(--gradient)',
                  }}
                  onClick={(e) => { e.stopPropagation(); setShowComments(true); }}
                  title={`${comment.author?.name}: ${comment.content}`}
                >
                  {idx + 1}
                </div>
              ))}

              {/* New comment placement */}
              {newCommentPos && (
                <div style={{
                  position: 'absolute',
                  left: `${newCommentPos.x}%`,
                  top: `${newCommentPos.y}%`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: 20,
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'var(--accent)', border: '2px solid white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(99,102,241,0.6)',
                  }}>
                    <Plus size={14} color="white" />
                  </div>
                  <div style={{
                    position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
                    marginTop: 8, background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 10, padding: 12, width: 250, boxShadow: 'var(--shadow-lg)',
                  }}
                    onClick={e => e.stopPropagation()}
                  >
                    <textarea
                      autoFocus
                      className="form-input"
                      style={{ minHeight: 70, fontSize: 13, marginBottom: 8 }}
                      placeholder="Add your comment..."
                      value={newCommentText}
                      onChange={e => setNewCommentText(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAddComment(); }}
                    />
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setNewCommentPos(null); setNewCommentText(''); }}>Cancel</button>
                      <button className="btn btn-primary btn-sm" onClick={handleAddComment} disabled={!newCommentText.trim()}>
                        <Send size={12} /> Post
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Slide actions toolbar */}
            {canEdit && (
              <div style={{
                display: 'flex', justifyContent: 'center', gap: 10, marginTop: 16,
              }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowAIEdit(v => !v)}
                  style={{ gap: 6 }}
                >
                  <Wand2 size={14} /> Edit with AI
                </button>
                {canComment && (
                  <button
                    className={`btn btn-sm ${placingComment ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => { setPlacingComment(v => !v); setNewCommentPos(null); }}
                    style={{ gap: 6 }}
                  >
                    <MessageSquare size={14} /> {placingComment ? 'Cancel' : 'Add comment'}
                  </button>
                )}
              </div>
            )}

            {/* AI Edit panel */}
            {showAIEdit && (
              <div className="card animate-slideUp" style={{ marginTop: 16, padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Sparkles size={16} color="var(--accent)" />
                  <span style={{ fontSize: 14, fontWeight: 600 }}>AI Slide Editor</span>
                  <button onClick={() => setShowAIEdit(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                    <X size={14} />
                  </button>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Describe what you want to change on this slide. Be specific!
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text" className="form-input" style={{ flex: 1, fontSize: 13 }}
                    placeholder='e.g., "Make the title larger and add bullet points" or "Change background to blue gradient"'
                    value={aiInstruction}
                    onChange={e => setAIInstruction(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAIEdit(); }}
                    disabled={aiLoading}
                  />
                  <button className="btn btn-primary btn-sm" onClick={handleAIEdit} disabled={!aiInstruction.trim() || aiLoading}>
                    {aiLoading ? <div className="spinner" /> : <><Send size={13} /> Apply</>}
                  </button>
                </div>
                {/* Quick suggestions */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                  {['Make text larger', 'Add more visual elements', 'Change color scheme', 'Simplify content'].map(s => (
                    <button key={s} className="tag" style={{ cursor: 'pointer', background: 'none' }}
                      onClick={() => setAIInstruction(s)} disabled={aiLoading}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Comments panel (right) */}
        {showComments && (
          <CommentPanel
            comments={comments}
            currentSlide={currentSlide}
            onReply={handleReply}
            onDelete={handleDeleteComment}
            onClose={() => setShowComments(false)}
            onResolve={async (commentId, resolved) => {
              try {
                await commentsAPI.update(id, commentId, { resolved });
                setComments(c => c.map(x => x.id === commentId ? { ...x, resolved } : x));
              } catch { toast.error('Failed to update comment'); }
            }}
            currentUser={user}
            canEdit={canComment}
          />
        )}
      </div>

      {/* Share modal */}
      {showShare && (
        <ShareModal
          presentationId={id}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}

function PresentationMode({ slides, currentSlide, onSlideChange, onExit }) {
  const [slide, setSlide] = useState(currentSlide);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        setSlide(s => Math.min(slides.length - 1, s + 1));
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        setSlide(s => Math.max(0, s - 1));
      }
      if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [slides.length, onExit]);

  return (
    <div style={{
      position: 'fixed', inset: 0, background: '#000', zIndex: 9999,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Slide */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {slides[slide]?.content ? (
          <iframe
            srcDoc={slides[slide].content}
            style={{ width: '100vw', height: '56.25vw', maxHeight: '100vh', maxWidth: '177.78vh', border: 'none' }}
            sandbox="allow-same-origin allow-scripts"
          />
        ) : (
          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 24 }}>Empty slide</div>
        )}
      </div>

      {/* Controls */}
      <div style={{
        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 100, padding: '8px 16px',
      }}>
        <button onClick={() => setSlide(s => Math.max(0, s - 1))} disabled={slide === 0}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'white', opacity: slide === 0 ? 0.3 : 1 }}>
          <ChevronLeft size={20} />
        </button>
        <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', minWidth: 60, textAlign: 'center' }}>
          {slide + 1} / {slides.length}
        </span>
        <button onClick={() => setSlide(s => Math.min(slides.length - 1, s + 1))} disabled={slide === slides.length - 1}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'white', opacity: slide === slides.length - 1 ? 0.3 : 1 }}>
          <ChevronRight size={20} />
        </button>
        <div style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.2)' }} />
        <button onClick={onExit} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}>
          <X size={16} /> <span style={{ fontSize: 12 }}>Exit</span>
        </button>
      </div>
    </div>
  );
}
