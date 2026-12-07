import { useState, useEffect, useCallback } from 'react';
import {
  Briefcase,
  MapPin,
  Search,
  Plus,
  ExternalLink,
  Upload,
  CheckCircle2,
  Loader2,
  Trash2,
  X,
  Building,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './ModulePages.css';

const OpportunitiesPage = () => {
  const { user } = useAuth();
  const canPost = user?.role === 'alumni' || user?.role === 'admin';
  const isStudent = user?.role === 'student';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);
  const [alert, setAlert] = useState(null);

  // Post modal
  const [showPostModal, setShowPostModal] = useState(false);
  const [posting, setPosting] = useState(false);
  const [postForm, setPostForm] = useState({
    title: '',
    type: 'Internship',
    company: '',
    location: '',
    applyLink: '',
    skills: '',
    description: '',
  });

  // Apply modal
  const [applyTarget, setApplyTarget] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [applyNote, setApplyNote] = useState('');
  const [applying, setApplying] = useState(false);

  const loadOpportunities = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (typeFilter) params.append('type', typeFilter);
      if (onlyMine) params.append('mine', 'true');
      const res = await api.get(`/opportunities?${params.toString()}`);
      if (res.data.success) setItems(res.data.data || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to load opportunities' });
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, onlyMine]);

  useEffect(() => {
    loadOpportunities();
  }, [loadOpportunities]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setPosting(true);
      const res = await api.post('/opportunities', postForm);
      if (res.data.success) {
        setShowPostModal(false);
        setPostForm({
          title: '',
          type: 'Internship',
          company: '',
          location: '',
          applyLink: '',
          skills: '',
          description: '',
        });
        setAlert({ type: 'success', message: 'Opportunity published and students notified!' });
        await loadOpportunities();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to post opportunity' });
    } finally {
      setPosting(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applyTarget) return;
    try {
      setApplying(true);
      const fd = new FormData();
      if (resumeFile) fd.append('resume', resumeFile);
      if (applyNote.trim()) fd.append('note', applyNote.trim());
      const res = await api.post(`/opportunities/${applyTarget._id}/apply`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        const externalUrl = res.data.data?.applyLink || applyTarget.applyLink;
        setApplyTarget(null);
        setResumeFile(null);
        setApplyNote('');
        setAlert({
          type: 'success',
          message: 'Application registered! Opening the external application portal...',
        });
        await loadOpportunities();
        if (externalUrl) {
          window.open(externalUrl, '_blank', 'noopener,noreferrer');
        }
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Application failed' });
    } finally {
      setApplying(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/opportunities/${id}`);
      setAlert({ type: 'success', message: 'Opportunity deleted' });
      await loadOpportunities();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Could not delete listing' });
    }
  };

  return (
    <div className="module-page">
      <AppNavbar />
      <main className="module-container">
        <section className="module-hero">
          <div>
            <div className="module-hero__eyebrow">
              <Briefcase size={14} />
              <span>Career Opportunities &amp; Referrals</span>
            </div>
            <h1 className="module-hero__title">Jobs &amp; Internships Portal</h1>
            <p className="module-hero__subtitle">
              Discover verified job openings and internships posted directly by alumni mentors across top engineering teams.
            </p>
          </div>
          {canPost && (
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => setShowPostModal(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Plus size={18} />
              <span>Post Opportunity</span>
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
              placeholder="Search by role, company, location, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="module-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="Internship">Internship</option>
            <option value="Job">Full-Time Job</option>
          </select>
          {canPost && (
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.55rem 0.9rem',
                borderRadius: '10px',
                border: `1.5px solid ${onlyMine ? '#1D4ED8' : '#E2E8F0'}`,
                background: onlyMine ? '#EFF6FF' : '#FFFFFF',
                color: onlyMine ? '#1D4ED8' : '#334155',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              <input
                type="checkbox"
                checked={onlyMine}
                onChange={(e) => setOnlyMine(e.target.checked)}
                style={{ accentColor: '#1D4ED8', cursor: 'pointer' }}
              />
              <span>My Listings Only</span>
            </label>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <Loader2 size={34} className="spinner" style={{ color: '#1D4ED8', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#64748B' }}>Loading opportunities...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="dashboard-empty">
            <div className="dashboard-empty__icon"><Briefcase size={24} /></div>
            <h3 className="dashboard-empty__title">No Opportunities Found</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B' }}>
              Try clearing filters or check back when alumni publish new roles.
            </p>
          </div>
        ) : (
          <div className="module-grid">
            {items.map((op) => {
              const isOwner = String(op.postedBy?._id) === String(user?._id) || user?.role === 'admin';
              return (
                <article key={op._id} className="module-card">
                  <div>
                    <div className="module-card__top">
                      <h2 className="module-card__title">{op.title}</h2>
                      <span className={`module-pill ${op.type === 'Job' ? 'module-pill--blue' : 'module-pill--amber'}`}>
                        {op.type}
                      </span>
                    </div>
                    <div className="module-card__meta" style={{ marginTop: '0.5rem' }}>
                      <span className="module-card__meta-item"><Building size={14} /> {op.company}</span>
                      <span className="module-card__meta-item"><MapPin size={14} /> {op.location}</span>
                    </div>
                    <p className="module-card__desc" style={{ marginTop: '0.75rem' }}>
                      {op.description}
                    </p>
                    {op.skills?.length > 0 && (
                      <div className="module-card__tags" style={{ marginTop: '0.75rem' }}>
                        {op.skills.map((s, idx) => (
                          <span key={idx} className="module-tag">{s}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="module-card__footer">
                    <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      Posted by {op.postedBy?.name || 'Alumni'} • {op.applicationCount || 0} applicant(s)
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      {isOwner && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDelete(op._id)}
                          title="Delete opportunity"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                      {isStudent ? (
                        op.hasApplied ? (
                          <a
                            href={op.applyLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
                          >
                            <CheckCircle2 size={15} color="#059669" />
                            <span>Applied • Open Link</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setApplyTarget(op)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                          >
                            <ExternalLink size={14} />
                            <span>Apply Now</span>
                          </button>
                        )
                      ) : (
                        <a
                          href={op.applyLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
                        >
                          <ExternalLink size={14} />
                          <span>View Link</span>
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

      {/* Post Opportunity Modal */}
      {showPostModal && (
        <div className="modal-overlay" onClick={() => setShowPostModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setShowPostModal(false)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
              Post Job or Internship
            </h2>
            <form onSubmit={handleCreate}>
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label">Role Title</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Software Engineer Intern"
                  value={postForm.title}
                  onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                />
              </div>
              <div className="form-grid-2" style={{ marginBottom: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select
                    className="form-input"
                    value={postForm.type}
                    onChange={(e) => setPostForm({ ...postForm, type: e.target.value })}
                  >
                    <option value="Internship">Internship</option>
                    <option value="Job">Job</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. Google India"
                    value={postForm.company}
                    onChange={(e) => setPostForm({ ...postForm, company: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid-2" style={{ marginBottom: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. Bengaluru / Remote"
                    value={postForm.location}
                    onChange={(e) => setPostForm({ ...postForm, location: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Application URL</label>
                  <input
                    type="url"
                    className="form-input"
                    required
                    placeholder="https://careers.company.com/..."
                    value={postForm.applyLink}
                    onChange={(e) => setPostForm({ ...postForm, applyLink: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label">Skills (comma-separated)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="React, Node.js, Python"
                  value={postForm.skills}
                  onChange={(e) => setPostForm({ ...postForm, skills: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '1.15rem' }}>
                <label className="form-label">Description</label>
                <textarea
                  rows={3}
                  className="form-input"
                  required
                  value={postForm.description}
                  onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPostModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={posting}>
                  {posting ? 'Publishing...' : 'Publish Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {applyTarget && (
        <div className="modal-overlay" onClick={() => setApplyTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setApplyTarget(null)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.35rem' }}>
              Apply for {applyTarget.title}
            </h2>
            <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '1rem' }}>
              {applyTarget.company} • {applyTarget.location}
            </p>
            <form onSubmit={handleApply}>
              <div className="form-group" style={{ marginBottom: '0.9rem' }}>
                <label className="form-label">Upload Resume (Optional PDF/DOC, max 10MB)</label>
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
                  <span>{resumeFile ? resumeFile.name : 'Choose resume file (or use profile resume)'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    style={{ display: 'none' }}
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <div className="form-group" style={{ marginBottom: '1.15rem' }}>
                <label className="form-label">Short Note (Optional)</label>
                <textarea
                  rows={3}
                  className="form-input"
                  placeholder="Highlight relevant skills or portfolio projects..."
                  value={applyNote}
                  onChange={(e) => setApplyNote(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setApplyTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={applying}>
                  {applying ? 'Submitting...' : 'Submit & Open Application Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunitiesPage;
