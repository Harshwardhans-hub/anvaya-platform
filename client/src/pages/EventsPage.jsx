import { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  Users,
  Plus,
  Search,
  CheckCircle2,
  X,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './ModulePages.css';

const EventsPage = () => {
  const { user } = useAuth();
  const canCreate = user?.role === 'alumni' || user?.role === 'admin';
  const isStudent = user?.role === 'student';

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [alert, setAlert] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'Webinar',
    date: '',
    time: '5:00 PM IST',
    mode: 'online',
    meetingLink: '',
    location: '',
    speakerBio: '',
    description: '',
  });

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (typeFilter) params.append('type', typeFilter);
      const res = await api.get(`/events?${params.toString()}`);
      if (res.data.success) setEvents(res.data.data || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to load events' });
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      const res = await api.post('/events', form);
      if (res.data.success) {
        setShowCreateModal(false);
        setForm({
          title: '',
          type: 'Webinar',
          date: '',
          time: '5:00 PM IST',
          mode: 'online',
          meetingLink: '',
          location: '',
          speakerBio: '',
          description: '',
        });
        setAlert({ type: 'success', message: 'Technical event published and students notified!' });
        await loadEvents();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Failed to publish event' });
    } finally {
      setCreating(false);
    }
  };

  const handleRegister = async (id) => {
    try {
      const res = await api.post(`/events/${id}/register`);
      if (res.data.success) {
        setAlert({ type: 'success', message: 'Registered for event successfully!' });
        await loadEvents();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Registration failed' });
    }
  };

  const handleCancelRegistration = async (id) => {
    try {
      const res = await api.delete(`/events/${id}/register`);
      if (res.data.success) {
        setAlert({ type: 'info', message: 'Event registration cancelled.' });
        await loadEvents();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Could not cancel' });
    }
  };

  const handleCloseEvent = async (id) => {
    try {
      const res = await api.put(`/events/${id}/close`);
      if (res.data.success) {
        setAlert({ type: 'info', message: 'Event closed for registrations.' });
        await loadEvents();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Could not close event' });
    }
  };

  return (
    <div className="module-page">
      <AppNavbar />
      <main className="module-container">
        <section className="module-hero">
          <div>
            <div className="module-hero__eyebrow">
              <Calendar size={14} />
              <span>Technical Webinars, Workshops &amp; Meetups</span>
            </div>
            <h1 className="module-hero__title">Events &amp; Webinars</h1>
            <p className="module-hero__subtitle">
              Join technical talks, placement workshops, and interactive alumni sessions hosted for the department.
            </p>
          </div>
          {canCreate && (
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => setShowCreateModal(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Plus size={18} />
              <span>Create Event</span>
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
              placeholder="Search events by topic, speaker, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="module-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Formats</option>
            <option value="Webinar">Webinar</option>
            <option value="Workshop">Workshop</option>
            <option value="Meetup">Meetup</option>
          </select>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <Loader2 size={34} className="spinner" style={{ color: '#1D4ED8', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#64748B' }}>Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="dashboard-empty">
            <div className="dashboard-empty__icon"><Calendar size={24} /></div>
            <h3 className="dashboard-empty__title">No Events Found</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B' }}>
              No matching technical events scheduled yet.
            </p>
          </div>
        ) : (
          <div className="module-grid">
            {events.map((ev) => {
              const isOwner = String(ev.createdBy?._id) === String(user?._id) || user?.role === 'admin';
              return (
                <article key={ev._id} className="module-card">
                  <div>
                    <div className="module-card__top">
                      <h2 className="module-card__title">{ev.title}</h2>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <span className="module-pill module-pill--cyan">{ev.type}</span>
                        <span className={`module-pill ${ev.isActive ? 'module-pill--green' : 'module-pill--red'}`}>
                          {ev.isActive ? 'Open' : 'Closed'}
                        </span>
                      </div>
                    </div>

                    <div className="module-card__meta" style={{ marginTop: '0.5rem' }}>
                      <span className="module-card__meta-item">
                        <Calendar size={14} /> {new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className="module-card__meta-item"><Clock size={14} /> {ev.time}</span>
                      <span className="module-card__meta-item">
                        {ev.mode === 'online' ? <Video size={14} /> : <MapPin size={14} />}
                        {ev.mode === 'online' ? 'Online' : ev.location}
                      </span>
                    </div>

                    {ev.speakerBio && (
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#1D4ED8', marginTop: '0.6rem' }}>
                        Speaker: {ev.speakerBio}
                      </div>
                    )}

                    <p className="module-card__desc" style={{ marginTop: '0.6rem' }}>
                      {ev.description}
                    </p>
                  </div>

                  <div className="module-card__footer">
                    <span className="module-card__meta-item" style={{ fontSize: '0.8rem', color: '#64748B' }}>
                      <Users size={14} /> {ev.attendeeCount || 0} registered
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {ev.meetingLink && (ev.isRegistered || !isStudent) && (
                        <a
                          href={ev.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none' }}
                        >
                          <ExternalLink size={14} />
                          <span>Join Link</span>
                        </a>
                      )}
                      {isOwner && ev.isActive && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleCloseEvent(ev._id)}
                        >
                          Close Event
                        </button>
                      )}
                      {isStudent && ev.isActive && (
                        ev.isRegistered ? (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleCancelRegistration(ev._id)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                          >
                            <CheckCircle2 size={14} color="#059669" />
                            <span>Registered (Cancel)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleRegister(ev._id)}
                          >
                            Register
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setShowCreateModal(false)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem' }}>
              Publish Technical Event
            </h2>
            <form onSubmit={handleCreate}>
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label">Event Title</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Cloud Architecture & Kubernetes Q&A"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="form-grid-2" style={{ marginBottom: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select
                    className="form-input"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="Webinar">Webinar</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Meetup">Meetup</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Mode</label>
                  <select
                    className="form-input"
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                  >
                    <option value="online">Online</option>
                    <option value="in-person">In-Person</option>
                  </select>
                </div>
              </div>
              <div className="form-grid-2" style={{ marginBottom: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                  />
                </div>
              </div>
              {form.mode === 'online' ? (
                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label className="form-label">Meeting / Webinar Link</label>
                  <input
                    type="url"
                    className="form-input"
                    required
                    placeholder="https://meet.google.com/..."
                    value={form.meetingLink}
                    onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                  />
                </div>
              ) : (
                <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                  <label className="form-label">Campus Venue</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. CSE Seminar Hall"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>
              )}
              <div className="form-group" style={{ marginBottom: '0.85rem' }}>
                <label className="form-label">Speaker Bio</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Name, Designation & Company"
                  value={form.speakerBio}
                  onChange={(e) => setForm({ ...form, speakerBio: e.target.value })}
                />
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
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Publishing...' : 'Publish Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
