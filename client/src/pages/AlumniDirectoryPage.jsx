import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  Building,
  GraduationCap,
  MapPin,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  MessageSquare,
  CheckCircle2,
  X,
  Loader2,
  Briefcase,
  Send,
  Database,
  Eye,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './AlumniDirectoryPage.css';

/**
 * AlumniDirectoryPage — Discover, search, and connect with verified alumni.
 *
 * HOW THIS WORKS (viva explanation):
 * 1. Queries Express endpoint GET /api/profile/alumni with search, filter, and page params.
 * 2. MongoDB filters via Mongoose regex and text indexes, populating user details.
 * 3. Never exposes password hashes or private JWT secrets.
 * 4. Includes interactive mentorship request modal and safe demo seeder trigger.
 */
const AlumniDirectoryPage = () => {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const navigate = useNavigate();
  const location = useLocation();
  // alumni user ID passed from the dashboard recommendation "Connect" button
  const highlightUserId = location.state?.highlightAlumniUserId ?? null;
  // ref so we can scroll the highlighted card into view
  const highlightCardRef = useRef(null);
  const [alumni, setAlumni] = useState([]);
  const [matchScores, setMatchScores] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Available filters from backend
  const [filterOptions, setFilterOptions] = useState({
    companies: [],
    skills: [],
    graduationYears: [],
    locations: [],
    expertise: [],
    branches: [],
  });

  // Current active filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [availableOnly, setAvailableOnly] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Detail & Mentorship Modal state
  const [profileModalAlumni, setProfileModalAlumni] = useState(null);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [requestTopic, setRequestTopic] = useState('Career Guidance & Placement Prep');
  const [requestMessage, setRequestMessage] = useState('');
  const [preferredMode, setPreferredMode] = useState('Video Call');
  const [submitting, setSubmitting] = useState(false);
  const [requestError, setRequestError] = useState(null);
  const [requestSent, setRequestSent] = useState(false);
  const [seedingLoading, setSeedingLoading] = useState(false);

  // Fetch alumni from API
  const fetchAlumni = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 9);

      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      if (selectedCompany) params.append('company', selectedCompany);
      if (selectedSkill) params.append('skill', selectedSkill);
      if (selectedYear) params.append('graduationYear', selectedYear);
      if (selectedBranch) params.append('branch', selectedBranch);
      if (selectedLocation) params.append('location', selectedLocation);
      if (selectedDomain) params.append('expertise', selectedDomain);
      if (availableOnly) params.append('available', availableOnly);
      if (sortBy && sortBy !== 'relevance') params.append('sort', sortBy);

      const res = await api.get(`/profile/alumni?${params.toString()}`);
      if (res.data.success) {
        setAlumni(res.data.data);
        setTotalPages(res.data.totalPages);
        setTotalCount(res.data.total);

        // Update available filter chips if provided
        if (res.data.filters) {
          setFilterOptions({
            companies: res.data.filters.companies || [],
            skills: res.data.filters.skills || [],
            graduationYears: res.data.filters.graduationYears || [],
            locations: res.data.filters.locations || [],
            expertise: res.data.filters.expertise || [],
            branches: res.data.filters.branches || [],
          });
        }
      }
    } catch (err) {
      console.error('Error fetching alumni directory:', err);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    searchTerm,
    selectedCompany,
    selectedSkill,
    selectedYear,
    selectedBranch,
    selectedLocation,
    selectedDomain,
    availableOnly,
    sortBy,
  ]);

  useEffect(() => {
    fetchAlumni();
  }, [fetchAlumni]);

  // Fetch AI match score percentages for student cards (Report Fig 4-2)
  useEffect(() => {
    if (user?.role !== 'student') return;
    api
      .get('/recommendations/alumni?limit=20')
      .then((res) => {
        if (res.data?.success) {
          const map = {};
          for (const rec of res.data.data || []) {
            map[String(rec._id)] = rec.score;
          }
          setMatchScores(map);
        }
      })
      .catch(() => {});
  }, [user?.role]);

  // When the alumni list is loaded AND we have a highlightUserId from the
  // dashboard recommendation, auto-open the mentorship modal for that alumni
  // and scroll their card into view.
  useEffect(() => {
    if (!highlightUserId || loading || alumni.length === 0) return;
    const target = alumni.find(
      (a) => String(a.user?._id) === String(highlightUserId) || String(a._id) === String(highlightUserId)
    );
    if (target) {
      setSelectedAlumni(target);
      setRequestMessage('');
      setRequestSent(false);
      // Scroll highlighted card into view after a short paint delay
      setTimeout(() => {
        if (highlightCardRef.current) {
          highlightCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alumni, loading, highlightUserId]);

  // Reset all filters to default
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCompany('');
    setSelectedSkill('');
    setSelectedYear('');
    setSelectedBranch('');
    setSelectedLocation('');
    setSelectedDomain('');
    setAvailableOnly('');
    setSortBy('newest');
    setPage(1);
  };

  // Safe Seeder button for examiners / viva demonstrations
  const handleSeedDemoAlumni = async () => {
    try {
      setSeedingLoading(true);
      const res = await api.post('/profile/seed-alumni?force=true');
      if (res.data.success) {
        handleResetFilters();
        await fetchAlumni();
      }
    } catch (err) {
      console.error('Error seeding demo alumni:', err);
    } finally {
      setSeedingLoading(false);
    }
  };

  const hasActiveFilters =
    searchTerm !== '' ||
    selectedCompany !== '' ||
    selectedSkill !== '' ||
    selectedYear !== '' ||
    selectedBranch !== '' ||
    selectedLocation !== '' ||
    selectedDomain !== '' ||
    availableOnly !== '';

  const displayedAlumni =
    sortBy === 'relevance'
      ? [...alumni].sort((a, b) => (matchScores[String(b._id)] || 0) - (matchScores[String(a._id)] || 0))
      : alumni;

  return (
    <div className="alumni-page">
      <AppNavbar />

      <main className="alumni-container">
        {/* ── Header ── */}
        <header className="alumni-header">
          <div className="alumni-header__tag">
            <Sparkles size={14} />
            <span>Alumni Mentorship Network</span>
          </div>
          <h1 className="alumni-header__title">Discover Alumni Mentors</h1>
          <p className="alumni-header__subtitle">
            Connect with verified graduates from top tech firms, startups, and
            research institutes. Get personalized 1-on-1 mentorship, resume
            reviews, and placement guidance.
          </p>
        </header>

        {/* ── Search & Filter Controls ── */}
        <section className="alumni-filters-card">
          <div className="alumni-search-row">
            <div className="alumni-search-input-wrapper">
              <Search size={18} className="alumni-search-icon" />
              <input
                type="text"
                className="alumni-search-input"
                placeholder="Search by mentor name, company, role, or technical skill..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn-reset-filters"
                onClick={handleResetFilters}
                title="Reset all search filters"
              >
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="alumni-filter-selects">
            {/* Filter: Company */}
            <select
              className="alumni-select"
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Companies</option>
              {filterOptions.companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Filter: Skill */}
            <select
              className="alumni-select"
              value={selectedSkill}
              onChange={(e) => {
                setSelectedSkill(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Skills</option>
              {filterOptions.skills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {/* Filter: Graduation Year */}
            <select
              className="alumni-select"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Graduation Years</option>
              {filterOptions.graduationYears.map((y) => (
                <option key={y} value={y}>
                  Class of {y}
                </option>
              ))}
            </select>

            {/* Filter: Domain / Expertise */}
            <select
              className="alumni-select"
              value={selectedDomain}
              onChange={(e) => {
                setSelectedDomain(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Domains</option>
              {filterOptions.expertise.map((exp) => (
                <option key={exp} value={exp}>
                  {exp}
                </option>
              ))}
            </select>

            {/* Filter: Location */}
            <select
              className="alumni-select"
              value={selectedLocation}
              onChange={(e) => {
                setSelectedLocation(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Locations</option>
              {filterOptions.locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            {/* Filter: Branch */}
            <select
              className="alumni-select"
              value={selectedBranch}
              onChange={(e) => {
                setSelectedBranch(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Branches</option>
              {filterOptions.branches.map((br) => (
                <option key={br} value={br}>
                  {br}
                </option>
              ))}
            </select>

            {/* Filter: Availability & Sort */}
            <select
              className="alumni-select"
              value={availableOnly}
              onChange={(e) => {
                setAvailableOnly(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Availability</option>
              <option value="true">Available for Mentorship</option>
            </select>

            <select
              className="alumni-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort: Latest Batch</option>
              <option value="relevance">Sort: Match Relevance</option>
              <option value="experience">Sort: Experience</option>
            </select>
          </div>
        </section>

        {/* ── Results Info Bar ── */}
        <div className="alumni-results-info">
          <span>
            Showing <span className="alumni-count-badge">{alumni.length}</span> of{' '}
            <span className="alumni-count-badge">{totalCount}</span> alumni mentors
          </span>
          {hasActiveFilters && (
            <span style={{ fontSize: '0.825rem', color: '#1D4ED8', fontWeight: 600 }}>
              Filtered Results Active
            </span>
          )}
        </div>

        {/* ── Main Alumni Content ── */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <Loader2
              size={36}
              className="spinner"
              style={{ color: '#1D4ED8', margin: '0 auto 1rem' }}
            />
            <p style={{ color: '#64748B', fontWeight: 500 }}>
              Fetching verified alumni profiles...
            </p>
          </div>
        ) : alumni.length === 0 ? (
          /* ── Empty State ── */
          <div className="alumni-empty">
            <div className="alumni-empty__icon">
              <Users size={32} />
            </div>
            <h2 className="alumni-empty__title">
              {totalCount === 0
                ? 'No Alumni Profiles Registered Yet'
                : 'No Mentors Matched Your Filters'}
            </h2>
            <p className="alumni-empty__desc">
              {totalCount === 0
                ? 'Your MongoDB Atlas database does not have any alumni profiles yet. Click below to safely populate 6 realistic demo alumni from Google, Microsoft, Amazon, Zomato, etc.'
                : 'Try adjusting your search keywords, clearing company or skill filters, or resetting all filters.'}
            </p>

            {totalCount === 0 ? (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={handleSeedDemoAlumni}
                disabled={seedingLoading}
                style={{ margin: '0 auto', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                {seedingLoading ? (
                  <>
                    <Loader2 size={18} className="spinner" />
                    <span>Seeding Database...</span>
                  </>
                ) : (
                  <>
                    <Database size={18} />
                    <span>Seed 6 Demo Alumni Profiles</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetFilters}
                style={{ margin: '0 auto' }}
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          /* ── Alumni Cards Grid ── */
          <>
            <div className="alumni-grid">
              {displayedAlumni.map((item) => {
                const initials = item.user?.name
                  ? item.user.name.charAt(0).toUpperCase()
                  : 'A';
                const matchScore = matchScores[String(item._id)];
                const isHighlighted =
                  highlightUserId &&
                  (String(item.user?._id) === String(highlightUserId) || String(item._id) === String(highlightUserId));

                return (
                  <div
                    key={item._id}
                    className={`alumni-card${isHighlighted ? ' alumni-card--highlighted' : ''}`}
                    ref={isHighlighted ? highlightCardRef : null}
                  >
                    <div>
                      {/* Card Header: Avatar + Name + Company */}
                      <div className="alumni-card__header">
                        <div className="alumni-card__avatar">{initials}</div>
                        <div className="alumni-card__user-info" style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                            <h2 className="alumni-card__name" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                              <span>{item.user?.name}</span>
                              {item.user?.isVerified && (
                                <ShieldCheck size={15} color="#059669" title="Verified Alumni" />
                              )}
                            </h2>
                            {typeof matchScore === 'number' && matchScore > 0 && (
                              <span
                                style={{
                                  background: '#ECFDF5',
                                  color: '#047857',
                                  border: '1px solid #A7F3D0',
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  padding: '0.18rem 0.55rem',
                                  borderRadius: '9999px',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {matchScore}% Match
                              </span>
                            )}
                          </div>
                          <div className="alumni-card__designation">
                            <Briefcase size={14} />
                            <span>{item.designation}</span>
                          </div>
                          <div className="alumni-card__company">
                            <Building size={14} />
                            <span>{item.company}</span>
                          </div>
                        </div>
                      </div>

                      {/* Meta Pills: Batch + Location + Available */}
                      <div className="alumni-card__meta-bar">
                        <span className="alumni-pill alumni-pill--batch">
                          <GraduationCap size={13} />
                          <span>Batch '{String(item.graduationYear).slice(-2)}</span>
                        </span>
                        {item.location && (
                          <span className="alumni-pill">
                            <MapPin size={13} />
                            <span>{item.location.split(',')[0]}</span>
                          </span>
                        )}
                        {item.availableForMentorship && (
                          <span className="alumni-pill alumni-pill--available">
                            <CheckCircle2 size={13} />
                            <span>Mentoring</span>
                          </span>
                        )}
                      </div>

                      {/* Bio */}
                      <p className="alumni-card__bio">
                        {item.bio || 'Experienced engineering alumnus open for student guidance.'}
                      </p>

                      {/* Skills */}
                      {item.skills && item.skills.length > 0 && (
                        <div>
                          <div className="alumni-card__section-label">Skills</div>
                          <div className="alumni-card__skills">
                            {item.skills.slice(0, 4).map((s, idx) => (
                              <span key={idx} className="skill-tag-small">
                                {s}
                              </span>
                            ))}
                            {item.skills.length > 4 && (
                              <span className="skill-tag-small" style={{ color: '#64748B' }}>
                                +{item.skills.length - 4}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Expertise */}
                      {item.expertise && item.expertise.length > 0 && (
                        <div>
                          <div className="alumni-card__section-label">Mentorship Topics</div>
                          <div className="alumni-card__expertise">
                            {item.expertise.slice(0, 3).map((e, idx) => (
                              <span key={idx} className="expertise-tag-small">
                                {e}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Footer: Action buttons */}
                    <div className="alumni-card__footer" style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setProfileModalAlumni(item)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap' }}
                      >
                        <Eye size={15} />
                        <span>View Profile</span>
                      </button>
                      {isStudent && (
                        <button
                          type="button"
                          className="btn-connect"
                          onClick={() => {
                            setSelectedAlumni(item);
                            setRequestMessage('');
                            setRequestSent(false);
                          }}
                        >
                          <MessageSquare size={16} />
                          <span>Request Mentorship</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Pagination Controls ── */}
            {totalPages > 1 && (
              <div className="alumni-pagination">
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>
                <span className="pagination-page-text">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* ── Connect / Mentorship Request Modal ── */}
      {selectedAlumni && (
        <div className="modal-overlay" onClick={() => setSelectedAlumni(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedAlumni(null)}
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {requestSent ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: '#ECFDF5',
                    color: '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem',
                  }}
                >
                  <CheckCircle2 size={32} />
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.5rem' }}>
                  Mentorship Request Sent!
                </h2>
                <p style={{ color: '#64748B', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
                  Your request has been routed to <strong>{selectedAlumni.user?.name}</strong> at{' '}
                  <strong>{selectedAlumni.company}</strong>. You will receive an email update when they accept.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setSelectedAlumni(null)}
                  style={{ margin: '0 auto' }}
                >
                  Done
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div className="alumni-card__avatar" style={{ width: '44px', height: '44px', fontSize: '1.1rem' }}>
                    {selectedAlumni.user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                      Connect with {selectedAlumni.user?.name}
                    </h2>
                    <p style={{ fontSize: '0.85rem', color: '#64748B', margin: 0 }}>
                      {selectedAlumni.designation} @ {selectedAlumni.company}
                    </p>
                  </div>
                </div>

                <div style={{ backgroundColor: '#F8FAFC', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', marginBottom: '0.4rem' }}>
                    Topics for Discussion
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {selectedAlumni.expertise?.map((exp, idx) => (
                      <span key={idx} className="expertise-tag-small">
                        {exp}
                      </span>
                    ))}
                  </div>
                </div>

                {requestError && (
                  <div
                    style={{
                      backgroundColor: '#FEF2F2',
                      border: '1px solid #FCA5A5',
                      color: '#991B1B',
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      marginBottom: '1rem',
                    }}
                  >
                    {requestError}
                  </div>
                )}

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!selectedAlumni?.user?._id) return;
                    setSubmitting(true);
                    setRequestError(null);
                    try {
                      const res = await api.post('/mentorship/request', {
                        alumniId: selectedAlumni.user._id,
                        topic: requestTopic,
                        message: requestMessage,
                        preferredMode,
                      });
                      if (res.data.success) {
                        setRequestSent(true);
                      }
                    } catch (err) {
                      const msg =
                        err.response?.data?.message ||
                        'Failed to send mentorship request. Please try again.';
                      setRequestError(msg);
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                >
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="form-label" htmlFor="mentor-topic">
                      Discussion Topic / Objective
                    </label>
                    <input
                      id="mentor-topic"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Resume Review, Mock Interview, System Design Guidance"
                      value={requestTopic}
                      onChange={(e) => setRequestTopic(e.target.value)}
                      required
                      disabled={submitting}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="form-label" htmlFor="mentor-mode">
                      Preferred Mentorship Mode
                    </label>
                    <select
                      id="mentor-mode"
                      className="form-input"
                      value={preferredMode}
                      onChange={(e) => setPreferredMode(e.target.value)}
                      disabled={submitting}
                    >
                      <option value="Video Call">Video Call</option>
                      <option value="Chat">Chat</option>
                      <option value="In-Person">In-Person</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                    <label className="form-label" htmlFor="mentor-msg">
                      Introduction & Mentorship Goal
                    </label>
                    <textarea
                      id="mentor-msg"
                      rows={4}
                      className="form-input"
                      placeholder={`Hello ${selectedAlumni.user?.name?.split(' ')[0]}, I am a student seeking advice on ${selectedAlumni.skills?.[0] || 'career paths'} and would love to ask a few questions about your journey at ${selectedAlumni.company}...`}
                      value={requestMessage}
                      onChange={(e) => setRequestMessage(e.target.value)}
                      required
                      disabled={submitting}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setSelectedAlumni(null);
                        setRequestError(null);
                      }}
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submitting}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="spinner" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          <span>Send Request</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Full Alumni Profile Modal (TP-08) ── */}
      {profileModalAlumni && (
        <div className="modal-overlay" onClick={() => setProfileModalAlumni(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setProfileModalAlumni(null)}
              aria-label="Close profile modal"
            >
              <X size={20} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1rem' }}>
              <div className="alumni-card__avatar" style={{ width: '52px', height: '52px', fontSize: '1.25rem' }}>
                {profileModalAlumni.user?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>{profileModalAlumni.user?.name}</span>
                  {profileModalAlumni.user?.isVerified && <ShieldCheck size={16} color="#059669" />}
                </h2>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>
                  {profileModalAlumni.designation} @ {profileModalAlumni.company}
                </p>
                <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem' }}>
                  Class of {profileModalAlumni.graduationYear} • {profileModalAlumni.experience || 1}+ yrs experience
                  {profileModalAlumni.location ? ` • ${profileModalAlumni.location}` : ''}
                </p>
              </div>
            </div>

            <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.6, marginBottom: '1rem' }}>
              {profileModalAlumni.bio || 'Experienced engineering alumnus open for student guidance.'}
            </p>

            {profileModalAlumni.skills?.length > 0 && (
              <div style={{ marginBottom: '0.9rem' }}>
                <div className="alumni-card__section-label">Technical Skills</div>
                <div className="alumni-card__skills">
                  {profileModalAlumni.skills.map((s, idx) => (
                    <span key={idx} className="skill-tag-small">{s}</span>
                  ))}
                </div>
              </div>
            )}

            {profileModalAlumni.expertise?.length > 0 && (
              <div style={{ marginBottom: '1.1rem' }}>
                <div className="alumni-card__section-label">Mentorship Expertise</div>
                <div className="alumni-card__expertise">
                  {profileModalAlumni.expertise.map((e, idx) => (
                    <span key={idx} className="expertise-tag-small">{e}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'flex-end', paddingTop: '0.75rem', borderTop: '1px solid #E2E8F0' }}>
              {profileModalAlumni.linkedinUrl && (
                <a
                  href={profileModalAlumni.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
                >
                  <ExternalLink size={14} />
                  <span>LinkedIn</span>
                </a>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  const partnerId = profileModalAlumni.user?._id;
                  setProfileModalAlumni(null);
                  navigate('/messages', { state: { partnerId } });
                }}
              >
                Message
              </button>
              {isStudent && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const target = profileModalAlumni;
                    setProfileModalAlumni(null);
                    setSelectedAlumni(target);
                    setRequestMessage('');
                    setRequestSent(false);
                  }}
                >
                  Request Mentorship
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniDirectoryPage;
