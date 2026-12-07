import { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  FileText,
  Video,
  Link2,
  Plus,
  Search,
  Upload,
  ExternalLink,
  Trash2,
  X,
  Loader2,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import { useAuth } from '../context/AuthContext';
import api, { getAssetUrl } from '../services/api';
import './ModulePages.css';

const ResourcesPage = () => {
  const { user } = useAuth();
  const canUpload = user?.role === 'alumni' || user?.role === 'admin';

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [alert, setAlert] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'Link',
    url: '',
    tags: '',
    description: '',
  });
  const [file, setFile] = useState(null);

  const loadResources = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (typeFilter) params.append('type', typeFilter);
      const res = await api.get(`/resources?${params.toString()}`);
      if (res.data.success) setResources(res.data.data || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to load resources' });
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('type', form.type);
      fd.append('description', form.description);
      fd.append('tags', form.tags);
      if (form.url.trim()) fd.append('url', form.url.trim());
      if (file) fd.append('file', file);

      const res = await api.post('/resources', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setShowModal(false);
        setForm({ title: '', type: 'Link', url: '', tags: '', description: '' });
        setFile(null);
        setAlert({ type: 'success', message: 'Educational resource shared!' });
        await loadResources();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to upload resource' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/resources/${id}`);
      setAlert({ type: 'info', message: 'Resource deleted' });
      await loadResources();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Could not delete resource' });
    }
  };

  const getIcon = (type) => {
    if (type === 'PDF') return <FileText size={16} />;
    if (type === 'Video') return <Video size={16} />;
    return <Link2 size={16} />;
  };

  return (
    <div className="module-page">
      <AppNavbar />
      <main className="module-container">
        <section className="module-hero">
          <div>
            <div className="module-hero__eyebrow">
              <BookOpen size={14} />
              <span>Interview Kits, Roadmaps &amp; Study Material</span>
            </div>
            <h1 className="module-hero__title">Educational Resources</h1>
            <p className="module-hero__subtitle">
              Curated PDFs, project roadmaps, technical articles, and preparation guides shared by experienced alumni.
            </p>
          </div>
          {canUpload && (
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => setShowModal(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Plus size={18} />
              <span>Upload Resource</span>
            </button>
          )}
        </section>

        {alert && (
          <div className={`status-banner status-banner--${alert.type}`}>
            <span>{alert.message}</span>
            <button type="button" onClick={() => setAlert(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>
              <X size={16} />
            </button>
          </div>
        )}

        <div className="module-toolbar">
          <div className="module-search-wrap">
            <Search size={17} className="module-search-icon" />
            <input
              type="text"
              className="module-search-input"
              placeholder="Search resources by title, topic, or tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="module-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Resource Types</option>
            <option value="PDF">PDF</option>
            <option value="Video">Video</option>
            <option value="Link">Link / Article</option>
          </select>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <Loader2 size={34} className="spinner" style={{ color: '#1D4ED8', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#64748B' }}>Loading educational resources...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="dashboard-empty">
            <div className="dashboard-empty__icon"><BookOpen size={24} /></div>
            <h3 className="dashboard-empty__title">No Resources Found</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B' }}>
              No study resources match your search criteria.
            </p>
          </div>
        ) : (
          <div className="module-grid">
            {resources.map((resItem) => {
              const isOwner =
                String(resItem.uploadedBy?._id) === String(user?._id) || user?.role === 'admin';
              const targetHref = resItem.filePath
                ? getAssetUrl(resItem.filePath)
                : resItem.url;
              return (
                <article key={resItem._id} className="module-card">
                  <div>
                    <div className="module-card__top">
                      <h2 className="module-card__title">{resItem.title}</h2>
                      <span className="module-pill module-pill--blue" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        {getIcon(resItem.type)}
                        <span>{resItem.type}</span>
                      </span>
                    </div>
                    <p className="module-card__desc" style={{ marginTop: '0.65rem' }}>
                      {resItem.description}
                    </p>
                    {resItem.tags?.length > 0 && (
                      <div className="module-card__tags" style={{ marginTop: '0.75rem' }}>
                        {resItem.tags.map((t, idx) => (
                          <span key={idx} className="module-tag">#{t}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="module-card__footer">
                    <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      Shared by {resItem.uploadedBy?.name || 'Alumni'}
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {isOwner && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDelete(resItem._id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                      {targetHref && (
                        <a
                          href={targetHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
                        >
                          <ExternalLink size={14} />
                          <span>{resItem.filePath ? 'Open / Download' : 'Open Resource'}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setShowModal(false)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
              Upload Educational Resource
            </h2>
            <form onSubmit={handleUpload}>
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label">Resource Title</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. System Design Interview Kit"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="form-grid-2" style={{ marginBottom: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Format Type</label>
                  <select
                    className="form-input"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="Link">Link / Article</option>
                    <option value="PDF">PDF Document</option>
                    <option value="Video">Video Tutorial</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="DSA, React, System Design"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label">External URL (if not uploading a file)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://..."
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label">Or Upload File (PDF/Video/DOC, max 10MB)</label>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.6rem 0.9rem',
                    border: '1.5px dashed #CBD5E1',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    color: '#334155',
                  }}
                >
                  <Upload size={16} />
                  <span>{file ? file.name : 'Choose PDF, Video, or Document'}</span>
                  <input
                    type="file"
                    accept=".pdf,.mp4,.webm,.doc,.docx,.ppt,.pptx"
                    style={{ display: 'none' }}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <div className="form-group" style={{ marginBottom: '1.15rem' }}>
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  className="form-input"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Share Resource'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourcesPage;
