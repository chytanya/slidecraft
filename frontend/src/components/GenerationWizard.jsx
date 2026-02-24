import { useState } from 'react';
import { Sparkles, X, ChevronRight, ChevronLeft, Palette, Target, Users, Wand2, Link as LinkIcon, Upload, Check } from 'lucide-react';
import { presentationsAPI } from '../utils/api';
import toast from 'react-hot-toast';
import ThemeSelector from './ThemeSelector';

const STEPS = ['Topic', 'Theme', 'Settings', 'Generate'];

const toneOptions = [
  { value: 'professional', label: 'Professional', desc: 'Formal, business-appropriate' },
  { value: 'creative', label: 'Creative', desc: 'Bold, artistic, expressive' },
  { value: 'educational', label: 'Educational', desc: 'Clear, informative, structured' },
  { value: 'inspirational', label: 'Inspirational', desc: 'Motivating, energetic, uplifting' },
  { value: 'casual', label: 'Casual', desc: 'Relaxed, conversational, friendly' },
];

const audienceOptions = [
  { value: 'executive', label: 'Executives', icon: '👔' },
  { value: 'technical', label: 'Technical', icon: '💻' },
  { value: 'general', label: 'General', icon: '👥' },
  { value: 'students', label: 'Students', icon: '🎓' },
  { value: 'investors', label: 'Investors', icon: '💼' },
];

export default function GenerationWizard({ onClose, onCreated }) {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    topic: '',
    description: '',
    slideCount: 8,
    theme: null,
    audienceLevel: 'general',
    toneStyle: 'professional',
  });

  const canProceed = [
    form.topic.trim().length >= 3,
    true, // theme is optional
    true, // settings have defaults
    true,
  ][step];

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await presentationsAPI.generate({
        topic: form.topic,
        description: form.description,
        slideCount: form.slideCount,
        theme: form.theme,
        audienceLevel: form.audienceLevel,
        toneStyle: form.toneStyle,
      });
      toast.success('Presentation created!');
      onCreated(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed. Please try again.');
      setLoading(false);
    }
  };

  const next = () => {
    if (step === STEPS.length - 1) {
      handleGenerate();
    } else {
      setStep(s => s + 1);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: 640 }}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Sparkles size={18} color="white" />
            </div>
            <div>
              <div className="modal-title">New Presentation</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Step {step + 1} of {STEPS.length}</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 32 }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                background: i < step ? 'var(--gradient)' : i === step ? 'rgba(99,102,241,0.2)' : 'var(--bg-secondary)',
                border: i === step ? '1px solid var(--accent)' : '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700,
                color: i < step ? 'white' : i === step ? 'var(--accent)' : 'var(--text-muted)',
                transition: 'all 0.2s',
              }}>
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              <span style={{ fontSize: 12, fontWeight: i === step ? 600 : 400, color: i === step ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s}</span>
              {i < STEPS.length - 1 && <div style={{ flex: 1, height: 1, background: 'var(--border)', marginLeft: 4 }} />}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="animate-fadeIn" key={step}>
          {step === 0 && (
            <div>
              <h3 style={{ marginBottom: 6, fontSize: '1.1rem' }}>What's your presentation about?</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
                Be as specific or broad as you like — Claude AI will do the rest.
              </p>

              <div className="form-group">
                <label className="form-label">Topic *</label>
                <input
                  type="text" className="form-input"
                  placeholder="e.g., 'The Future of Renewable Energy' or 'Q4 Sales Review'"
                  value={form.topic}
                  onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label className="form-label">Additional context <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <textarea
                  className="form-input"
                  placeholder="Key points to cover, specific data, audience context..."
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  style={{ minHeight: 80 }}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Number of slides</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[5, 8, 10, 12, 15].map(n => (
                    <button
                      key={n}
                      onClick={() => setForm(f => ({ ...f, slideCount: n }))}
                      style={{
                        padding: '8px 18px', borderRadius: 8, border: '1px solid',
                        borderColor: form.slideCount === n ? 'var(--accent)' : 'var(--border)',
                        background: form.slideCount === n ? 'var(--accent-light)' : 'var(--bg-secondary)',
                        color: form.slideCount === n ? 'var(--accent)' : 'var(--text-secondary)',
                        fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >{n}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 style={{ marginBottom: 6, fontSize: '1.1rem' }}>Choose a theme</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
                Upload an image, paste a URL, or pick a preset. Skip to use the default theme.
              </p>
              <ThemeSelector
                value={form.theme}
                onChange={theme => setForm(f => ({ ...f, theme }))}
              />
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 style={{ marginBottom: 6, fontSize: '1.1rem' }}>Customize your presentation</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                Tailor the style and audience to get the perfect result.
              </p>

              <div className="form-group">
                <label className="form-label">Tone & Style</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {toneOptions.map(opt => (
                    <label
                      key={opt.value}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        padding: '12px 14px', borderRadius: 10, cursor: 'pointer',
                        border: '1px solid',
                        borderColor: form.toneStyle === opt.value ? 'var(--accent)' : 'var(--border)',
                        background: form.toneStyle === opt.value ? 'var(--accent-light)' : 'var(--bg-secondary)',
                        transition: 'all 0.15s',
                      }}
                    >
                      <input
                        type="radio" name="tone" value={opt.value}
                        checked={form.toneStyle === opt.value}
                        onChange={() => setForm(f => ({ ...f, toneStyle: opt.value }))}
                        style={{ accentColor: 'var(--accent)' }}
                      />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{opt.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Target audience</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {audienceOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setForm(f => ({ ...f, audienceLevel: opt.value }))}
                      style={{
                        padding: '8px 14px', borderRadius: 8, border: '1px solid',
                        borderColor: form.audienceLevel === opt.value ? 'var(--accent)' : 'var(--border)',
                        background: form.audienceLevel === opt.value ? 'var(--accent-light)' : 'var(--bg-secondary)',
                        color: form.audienceLevel === opt.value ? 'var(--accent)' : 'var(--text-secondary)',
                        fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
                        display: 'flex', alignItems: 'center', gap: 6,
                      }}
                    >
                      <span>{opt.icon}</span> {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              {loading ? (
                <div>
                  <div style={{ marginBottom: 24 }}>
                    <div style={{
                      width: 80, height: 80, borderRadius: '50%',
                      background: 'rgba(99,102,241,0.1)',
                      border: '2px solid rgba(99,102,241,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      margin: '0 auto 24px',
                      animation: 'glow 2s ease-in-out infinite',
                    }}>
                      <Wand2 size={32} color="#6366f1" style={{ animation: 'float 2s ease-in-out infinite' }} />
                    </div>
                    <h3 style={{ marginBottom: 12 }}>Claude is crafting your presentation...</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                      Generating {form.slideCount} slides about "{form.topic}"
                    </p>
                  </div>
                  <div className="progress-bar" style={{ maxWidth: 300, margin: '0 auto' }}>
                    <div className="progress-fill animate-pulse" style={{ width: '70%' }} />
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>This usually takes 15-30 seconds...</p>
                </div>
              ) : (
                <div>
                  <div style={{
                    width: 80, height: 80, borderRadius: '50%',
                    background: 'rgba(99,102,241,0.1)',
                    border: '2px solid rgba(99,102,241,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 24px',
                  }}>
                    <Wand2 size={32} color="#6366f1" />
                  </div>
                  <h3 style={{ marginBottom: 12 }}>Ready to generate!</h3>
                  <div style={{
                    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                    borderRadius: 12, padding: 20, maxWidth: 380, margin: '0 auto',
                    textAlign: 'left',
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {[
                        { label: 'Topic', value: form.topic },
                        { label: 'Slides', value: form.slideCount },
                        { label: 'Tone', value: form.toneStyle },
                        { label: 'Audience', value: form.audienceLevel },
                        { label: 'Theme', value: form.theme?.name || 'Default (Dark)' },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
                          <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {!loading && (
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 32, borderTop: '1px solid var(--border)', paddingTop: 24 }}>
            <button
              className="btn btn-secondary"
              onClick={step === 0 ? onClose : () => setStep(s => s - 1)}
              disabled={loading}
            >
              {step === 0 ? 'Cancel' : <><ChevronLeft size={15} /> Back</>}
            </button>
            <button
              className="btn btn-primary"
              onClick={next}
              disabled={!canProceed || loading}
              style={{ minWidth: 140 }}
            >
              {step === STEPS.length - 1 ? (
                <><Wand2 size={15} /> Generate</>
              ) : (
                <>Next <ChevronRight size={15} /></>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
