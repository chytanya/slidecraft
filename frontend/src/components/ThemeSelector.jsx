import { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, Palette, X, Check, Loader } from 'lucide-react';
import { presentationsAPI } from '../utils/api';
import toast from 'react-hot-toast';

const PRESET_THEMES = [
  { name: 'Deep Space', primaryColor: '#6366f1', secondaryColor: '#8b5cf6', backgroundColor: '#0a0a18', textColor: '#f0f0ff', accentColor: '#06b6d4', fontFamily: 'Inter', style: 'modern' },
  { name: 'Midnight', primaryColor: '#3b82f6', secondaryColor: '#6366f1', backgroundColor: '#050510', textColor: '#e8e8ff', accentColor: '#60a5fa', fontFamily: 'Inter', style: 'modern' },
  { name: 'Aurora', primaryColor: '#10b981', secondaryColor: '#06b6d4', backgroundColor: '#020f0a', textColor: '#ecfdf5', accentColor: '#34d399', fontFamily: 'Plus Jakarta Sans', style: 'elegant' },
  { name: 'Ember', primaryColor: '#f59e0b', secondaryColor: '#ef4444', backgroundColor: '#0f0800', textColor: '#fffbeb', accentColor: '#fbbf24', fontFamily: 'Inter', style: 'bold' },
  { name: 'Rose', primaryColor: '#ec4899', secondaryColor: '#8b5cf6', backgroundColor: '#0f0010', textColor: '#fdf2f8', accentColor: '#f472b6', fontFamily: 'Plus Jakarta Sans', style: 'creative' },
  { name: 'Clean Light', primaryColor: '#6366f1', secondaryColor: '#8b5cf6', backgroundColor: '#ffffff', textColor: '#1e1e2e', accentColor: '#06b6d4', fontFamily: 'Inter', style: 'minimal' },
  { name: 'Corporate', primaryColor: '#0ea5e9', secondaryColor: '#3b82f6', backgroundColor: '#0c1929', textColor: '#e2e8f0', accentColor: '#38bdf8', fontFamily: 'Inter', style: 'professional' },
  { name: 'Nature', primaryColor: '#22c55e', secondaryColor: '#16a34a', backgroundColor: '#051a0d', textColor: '#f0fdf4', accentColor: '#86efac', fontFamily: 'Plus Jakarta Sans', style: 'elegant' },
];

export default function ThemeSelector({ value, onChange }) {
  const [mode, setMode] = useState('preset'); // preset | url | upload
  const [urlInput, setUrlInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadPreview, setUploadPreview] = useState(null);
  const fileRef = useRef(null);

  const handleAnalyzeUrl = async () => {
    if (!urlInput.trim()) return;
    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('url', urlInput);
      formData.append('description', `Design theme from: ${urlInput}`);
      const res = await presentationsAPI.analyzeTheme(formData);
      onChange(res.data.theme);
      toast.success(`Theme extracted: ${res.data.theme.name}`);
    } catch {
      toast.error('Could not analyze URL. Please try a direct image URL.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadPreview(URL.createObjectURL(file));
    setAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await presentationsAPI.analyzeTheme(formData);
      onChange(res.data.theme);
      toast.success(`Theme extracted: ${res.data.theme.name}`);
    } catch {
      toast.error('Could not analyze image. Please try another.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      {/* Mode tabs */}
      <div className="tabs" style={{ marginBottom: 20 }}>
        {[
          { key: 'preset', label: 'Presets', icon: Palette },
          { key: 'upload', label: 'Upload Image', icon: Upload },
          { key: 'url', label: 'From URL', icon: LinkIcon },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} className={`tab-btn ${mode === key ? 'active' : ''}`}
            onClick={() => setMode(key)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {mode === 'preset' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          {/* None option */}
          <button
            onClick={() => onChange(null)}
            style={{
              padding: '12px 8px', borderRadius: 10, border: '1px solid',
              borderColor: !value ? 'var(--accent)' : 'var(--border)',
              background: !value ? 'var(--accent-light)' : 'var(--bg-secondary)',
              cursor: 'pointer', transition: 'all 0.15s',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
            }}
          >
            <div style={{ width: '100%', height: 40, borderRadius: 6, background: 'linear-gradient(135deg, #0f0f1a, #1a1a2e)', border: '1px solid rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 500 }}>Default</span>
            {!value && <Check size={12} color="var(--accent)" />}
          </button>

          {PRESET_THEMES.map(theme => {
            const isSelected = value?.name === theme.name;
            return (
              <button
                key={theme.name}
                onClick={() => onChange(theme)}
                style={{
                  padding: '10px 8px', borderRadius: 10, border: '1px solid',
                  borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                  background: isSelected ? 'var(--accent-light)' : 'var(--bg-secondary)',
                  cursor: 'pointer', transition: 'all 0.15s',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  position: 'relative',
                }}
              >
                <div style={{
                  width: '100%', height: 40, borderRadius: 6, overflow: 'hidden',
                  background: theme.backgroundColor,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative',
                }}>
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: `linear-gradient(135deg, ${theme.primaryColor}60, ${theme.secondaryColor}40)`,
                  }} />
                  <div style={{ position: 'relative', width: 24, height: 3, borderRadius: 2, background: theme.primaryColor }} />
                </div>
                <span style={{ fontSize: 10, color: isSelected ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 500 }}>{theme.name}</span>
                {isSelected && <div style={{ position: 'absolute', top: 6, right: 6, width: 16, height: 16, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={10} color="white" /></div>}
              </button>
            );
          })}
        </div>
      )}

      {mode === 'upload' && (
        <div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
          <div
            onClick={() => !analyzing && fileRef.current?.click()}
            style={{
              border: '2px dashed var(--border)', borderRadius: 12, padding: 40,
              textAlign: 'center', cursor: analyzing ? 'wait' : 'pointer',
              transition: 'all 0.2s', background: 'var(--bg-secondary)',
            }}
            onMouseEnter={e => !analyzing && (e.currentTarget.style.borderColor = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            {analyzing ? (
              <div>
                <Loader size={32} color="var(--accent)" style={{ animation: 'spin 1s linear infinite', marginBottom: 12 }} />
                <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>Analyzing image with AI...</p>
              </div>
            ) : uploadPreview ? (
              <div>
                <img src={uploadPreview} alt="Theme source" style={{ maxHeight: 120, borderRadius: 8, marginBottom: 12 }} />
                {value && <p style={{ fontSize: 13, color: 'var(--green)' }}>✓ Theme extracted: {value.name}</p>}
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Click to upload a different image</p>
              </div>
            ) : (
              <div>
                <Upload size={32} color="var(--text-muted)" style={{ marginBottom: 12 }} />
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Drop an image here or click to browse</p>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>Upload any image — brand guidelines, reference design, photo — to extract a theme</p>
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'url' && (
        <div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            Paste a URL to a website or image. Claude AI will analyze it and extract a color theme.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              type="url" className="form-input" style={{ flex: 1 }}
              placeholder="https://example.com or https://example.com/image.png"
              value={urlInput}
              onChange={e => setUrlInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAnalyzeUrl()}
            />
            <button
              className="btn btn-primary"
              onClick={handleAnalyzeUrl}
              disabled={!urlInput.trim() || analyzing}
              style={{ flexShrink: 0 }}
            >
              {analyzing ? <Loader size={15} style={{ animation: 'spin 1s linear infinite' }} /> : 'Extract'}
            </button>
          </div>
          {value && mode === 'url' && (
            <div style={{
              marginTop: 16, background: 'var(--bg-secondary)', borderRadius: 10,
              padding: '14px 16px', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {[value.primaryColor, value.secondaryColor, value.accentColor].map(c => (
                  <div key={c} style={{ width: 20, height: 20, borderRadius: '50%', background: c, border: '1px solid rgba(255,255,255,0.2)' }} />
                ))}
              </div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{value.name}</span>
              <span className="badge badge-green" style={{ marginLeft: 'auto' }}>Extracted</span>
            </div>
          )}
        </div>
      )}

      {/* Selected theme preview */}
      {value && (
        <div style={{
          marginTop: 20, padding: '14px 16px',
          background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: 10, display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {[value.primaryColor, value.secondaryColor, value.backgroundColor].map((c, i) => (
              <div key={i} style={{ width: 18, height: 18, borderRadius: '50%', background: c, border: '1px solid rgba(255,255,255,0.15)' }} />
            ))}
          </div>
          <span style={{ fontSize: 13, flex: 1 }}>
            <span style={{ fontWeight: 600 }}>{value.name}</span>
            {value.style && <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: 12 }}>· {value.style}</span>}
          </span>
          <button onClick={() => onChange(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2, borderRadius: 4, display: 'flex' }}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
