import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileText,
  Briefcase,
  Calendar,
  BookOpen,
  Loader2,
  ClipboardList,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import api from '../services/api';
import './ModulePages.css';

const AdminDashboardPage = () => {
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [content, setContent] = useState({ opportunities: [], events: [], resources: [] });
  const [recommendations, setRecommendations] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [sRes, uRes, cRes, rRes, aRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/content'),
        api.get('/admin/recommendations'),
        api.get('/admin/audit-logs'),
      ]);
      if (sRes.data.success) setStats(sRes.data.data);
      if (uRes.data.success) setUsers(uRes.data.data || []);
      if (cRes.data.success) setContent(cRes.data.data || { opportunities: [], events: [], resources: [] });
      if (rRes.data.success) setRecommendations(rRes.data.data || []);
      if (aRes.data.success) setAuditLogs(aRes.data.data || []);
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Error loading admin dashboard' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleVerifyUser = async (userId, decision) => {
    try {
      const res = await api.put(`/admin/users/${userId}/verify`, { decision });
      if (res.data.success) {
        setAlert({ type: 'success', message: `User marked as ${decision}` });
        await loadAll();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Verification failed' });
    }
  };

  const handleModerateContent = async (kind, id, isApproved) => {
    try {
      await api.put(`/admin/content/${kind}/${id}`, { isApproved });
      setAlert({ type: 'info', message: `${kind} visibility updated.` });
      await loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Moderation failed' });
    }
  };

  const handleReviewRec = async (id, status) => {
    try {
      await api.put(`/admin/recommendations/${id}`, { status });
      setAlert({ type: 'success', message: `Recommendation set to ${status}` });
      await loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: err.response?.data?.message || 'Update failed' });
    }
  };

  return (
    <div className="module-page">
      <AppNavbar />
      <main className="module-container">
        <section className="module-hero">
          <div>
            <div className="module-hero__eyebrow">
              <ShieldCheck size={14} />
              <span>Technical Education Department Oversight</span>
            </div>
            <h1 className="module-hero__title">Admin Verification &amp; Moderation</h1>
            <p className="module-hero__subtitle">
              Verify institutional alumni accounts, moderate opportunities/events/resources, audit AI recommendations, and track platform metrics.
            </p>
          </div>
        </section>

        {alert && (
          <div className={`status-banner status-banner--${alert.type}`}>
            <span>{alert.message}</span>
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="dashboard-grid" style={{ marginBottom: '1.75rem' }}>
            <div className="dashboard-card">
              <div className="dashboard-card__header">
                <div className="dashboard-card__icon dashboard-card__icon--blue"><Users size={20} /></div>
                <span className="tech-tag">Total Accounts</span>
              </div>
              <h2 className="dashboard-card__title">Platform Users</h2>
              <div className="dashboard-card__value">{stats.totalUsers}</div>
              <p className="dashboard-card__desc">{stats.studentCount} students • {stats.alumniCount} alumni</p>
            </div>
            <div className="dashboard-card">
              <div className="dashboard-card__header">
                <div className="dashboard-card__icon dashboard-card__icon--amber"><ShieldCheck size={20} /></div>
                <span className="tech-tag">Pending</span>
              </div>
              <h2 className="dashboard-card__title">Pending Alumni Verification</h2>
              <div className="dashboard-card__value">{stats.pendingVerifications}</div>
              <p className="dashboard-card__desc">Awaiting institutional approval</p>
            </div>
            <div className="dashboard-card">
              <div className="dashboard-card__header">
                <div className="dashboard-card__icon dashboard-card__icon--green"><Briefcase size={20} /></div>
                <span className="tech-tag">Ecosystem</span>
              </div>
              <h2 className="dashboard-card__title">Active Content</h2>
              <div className="dashboard-card__value">
                {stats.opportunityCount + stats.eventCount + stats.resourceCount}
              </div>
              <p className="dashboard-card__desc">
                {stats.opportunityCount} jobs • {stats.eventCount} events • {stats.resourceCount} resources
              </p>
            </div>
            <div className="dashboard-card">
              <div className="dashboard-card__header">
                <div className="dashboard-card__icon dashboard-card__icon--cyan"><Sparkles size={20} /></div>
                <span className="tech-tag">Scikit-learn</span>
              </div>
              <h2 className="dashboard-card__title">AI Recommendations</h2>
              <div className="dashboard-card__value">{stats.recommendationCount}</div>
              <p className="dashboard-card__desc">
                {stats.aiModels?.[0]?.algorithm || 'TF-IDF + Cosine Similarity'}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="dashboard-tabs" style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`dashboard-tab ${tab === 'users' ? 'dashboard-tab--active' : ''}`}
            onClick={() => setTab('users')}
          >
            <Users size={15} />
            <span>User Verification ({users.length})</span>
          </button>
          <button
            type="button"
            className={`dashboard-tab ${tab === 'content' ? 'dashboard-tab--active' : ''}`}
            onClick={() => setTab('content')}
          >
            <FileText size={15} />
            <span>Content Moderation</span>
          </button>
          <button
            type="button"
            className={`dashboard-tab ${tab === 'recommendations' ? 'dashboard-tab--active' : ''}`}
            onClick={() => setTab('recommendations')}
          >
            <Sparkles size={15} />
            <span>AI Recommendations ({recommendations.length})</span>
          </button>
          <button
            type="button"
            className={`dashboard-tab ${tab === 'audit' ? 'dashboard-tab--active' : ''}`}
            onClick={() => setTab('audit')}
          >
            <ClipboardList size={15} />
            <span>Audit Logs ({auditLogs.length})</span>
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <Loader2 size={32} className="spinner" style={{ color: '#1D4ED8', margin: '0 auto' }} />
          </div>
        ) : (
          <>
            {tab === 'users' && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Details</th>
                      <th>Verification</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td style={{ fontWeight: 600 }}>{u.name}</td>
                        <td>{u.email}</td>
                        <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                        <td style={{ fontSize: '0.8rem', color: '#475569' }}>
                          {u.role === 'alumni'
                            ? `${u.profile?.designation || '—'} @ ${u.profile?.company || '—'}`
                            : `${u.profile?.rollNo || 'No Roll No'} • ${u.profile?.branch || '—'}`}
                        </td>
                        <td>
                          <span
                            className={`module-pill ${
                              u.verificationStatus === 'verified'
                                ? 'module-pill--green'
                                : u.verificationStatus === 'rejected'
                                ? 'module-pill--red'
                                : 'module-pill--amber'
                            }`}
                          >
                            {u.verificationStatus || (u.isVerified ? 'verified' : 'pending')}
                          </span>
                        </td>
                        <td>
                          {u.role !== 'admin' && (
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleVerifyUser(u._id, 'verified')}
                              >
                                <CheckCircle2 size={14} /> Verify
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleVerifyUser(u._id, 'rejected')}
                              >
                                <XCircle size={14} /> Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'content' && (
              <div style={{ display: 'grid', gap: '1.25rem' }}>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Kind</th>
                        <th>Title</th>
                        <th>Posted By</th>
                        <th>Status</th>
                        <th>Moderation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ...content.opportunities.map((x) => ({ ...x, kind: 'opportunity', owner: x.postedBy?.name })),
                        ...content.events.map((x) => ({ ...x, kind: 'event', owner: x.createdBy?.name })),
                        ...content.resources.map((x) => ({ ...x, kind: 'resource', owner: x.uploadedBy?.name })),
                      ].map((row) => (
                        <tr key={`${row.kind}-${row._id}`}>
                          <td style={{ textTransform: 'capitalize', fontWeight: 600 }}>
                            {row.kind === 'opportunity' && <Briefcase size={14} />}
                            {row.kind === 'event' && <Calendar size={14} />}
                            {row.kind === 'resource' && <BookOpen size={14} />} {row.kind}
                          </td>
                          <td>{row.title}</td>
                          <td>{row.owner || '—'}</td>
                          <td>
                            <span className={`module-pill ${row.isApproved ? 'module-pill--green' : 'module-pill--red'}`}>
                              {row.isApproved ? 'Approved' : 'Hidden'}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleModerateContent(row.kind, row._id, !row.isApproved)}
                            >
                              {row.isApproved ? 'Hide' : 'Approve'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'recommendations' && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Type</th>
                      <th>Target</th>
                      <th>Score</th>
                      <th>Status</th>
                      <th>Review</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recommendations.map((rec) => (
                      <tr key={rec._id}>
                        <td>{rec.user?.name || 'Student'}</td>
                        <td><span className="module-pill module-pill--cyan">{rec.type}</span></td>
                        <td>{rec.targetTitle || String(rec.targetId)}</td>
                        <td><strong>{rec.score}%</strong></td>
                        <td>
                          <span
                            className={`module-pill ${
                              rec.status === 'Approved'
                                ? 'module-pill--green'
                                : rec.status === 'Rejected' || rec.status === 'Dismissed'
                                ? 'module-pill--red'
                                : 'module-pill--amber'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleReviewRec(rec._id, 'Approved')}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleReviewRec(rec._id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'audit' && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Admin</th>
                      <th>Action</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log._id}>
                        <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem', color: '#64748B' }}>
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td>{log.admin?.name || 'Admin'}</td>
                        <td><span className="module-pill module-pill--blue">{log.action}</span></td>
                        <td>{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboardPage;
