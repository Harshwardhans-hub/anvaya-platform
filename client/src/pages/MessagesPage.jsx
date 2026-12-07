import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, Send, Loader2, Users } from 'lucide-react';
import AppNavbar from '../components/AppNavbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './ModulePages.css';

const MessagesPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const initialPartnerId = location.state?.partnerId || null;

  const [conversations, setConversations] = useState([]);
  const [partners, setPartners] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  const loadSidebar = useCallback(async () => {
    try {
      const [convRes, partRes] = await Promise.all([
        api.get('/messages/conversations'),
        api.get('/messages/partners'),
      ]);
      const convs = convRes.data?.data || [];
      const parts = partRes.data?.data || [];
      setConversations(convs);
      setPartners(parts);

      if (!activePartner) {
        if (initialPartnerId) {
          const found =
            convs.find((c) => String(c.partner?._id) === String(initialPartnerId))?.partner ||
            parts.find((p) => String(p._id) === String(initialPartnerId));
          if (found) setActivePartner(found);
        } else if (convs.length > 0) {
          setActivePartner(convs[0].partner);
        } else if (parts.length > 0) {
          setActivePartner(parts[0]);
        }
      }
    } catch (err) {
      console.error('Error loading messages sidebar:', err);
    } finally {
      setLoading(false);
    }
  }, [activePartner, initialPartnerId]);

  const loadThread = useCallback(async (partnerId) => {
    if (!partnerId) return;
    try {
      const res = await api.get(`/messages/${partnerId}`);
      if (res.data.success) {
        setMessages(res.data.data || []);
      }
    } catch (err) {
      console.error('Error loading thread:', err);
    }
  }, []);

  useEffect(() => {
    loadSidebar();
  }, [loadSidebar]);

  useEffect(() => {
    if (!activePartner?._id) return;
    loadThread(activePartner._id);
    const id = setInterval(() => loadThread(activePartner._id), 6000);
    return () => clearInterval(id);
  }, [activePartner, loadThread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activePartner?._id) return;
    try {
      setSending(true);
      const res = await api.post('/messages', {
        recipientId: activePartner._id,
        content: draft.trim(),
      });
      if (res.data.success) {
        setDraft('');
        await loadThread(activePartner._id);
        await loadSidebar();
      }
    } finally {
      setSending(false);
    }
  };

  // Merge conversations + remaining partners
  const convPartnerIds = new Set(conversations.map((c) => String(c.partner?._id)));
  const remainingPartners = partners.filter((p) => !convPartnerIds.has(String(p._id)));

  return (
    <div className="module-page">
      <AppNavbar />
      <main className="module-container">
        <section className="module-hero">
          <div>
            <div className="module-hero__eyebrow">
              <MessageSquare size={14} />
              <span>Direct Student–Alumni Communication</span>
            </div>
            <h1 className="module-hero__title">Messages</h1>
            <p className="module-hero__subtitle">
              Chat directly with alumni mentors and students for structured follow-ups and career guidance.
            </p>
          </div>
        </section>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
            <Loader2 size={34} className="spinner" style={{ color: '#1D4ED8', margin: '0 auto 0.75rem' }} />
            <p style={{ color: '#64748B' }}>Loading conversations...</p>
          </div>
        ) : (
          <div className="messages-layout">
            <aside className="messages-sidebar">
              <div className="messages-sidebar__head">
                <div style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Users size={16} color="#1D4ED8" />
                  <span>Conversations &amp; Contacts</span>
                </div>
              </div>
              <div className="messages-list">
                {conversations.map((c) => {
                  const isActive = String(activePartner?._id) === String(c.partner?._id);
                  return (
                    <button
                      key={c.partner._id}
                      type="button"
                      className={`messages-partner ${isActive ? 'messages-partner--active' : ''}`}
                      onClick={() => setActivePartner(c.partner)}
                    >
                      <div className="messages-avatar">
                        {c.partner.name?.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0F172A' }}>
                          {c.partner.name}
                        </div>
                        <div style={{ fontSize: '0.77rem', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {c.lastMessage}
                        </div>
                      </div>
                      {c.unreadCount > 0 && (
                        <span className="module-pill module-pill--blue">{c.unreadCount}</span>
                      )}
                    </button>
                  );
                })}

                {remainingPartners.length > 0 && (
                  <div style={{ padding: '0.5rem 1rem', fontSize: '0.72rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', background: '#F1F5F9' }}>
                    Start New Chat
                  </div>
                )}

                {remainingPartners.map((p) => {
                  const isActive = String(activePartner?._id) === String(p._id);
                  return (
                    <button
                      key={p._id}
                      type="button"
                      className={`messages-partner ${isActive ? 'messages-partner--active' : ''}`}
                      onClick={() => setActivePartner(p)}
                    >
                      <div className="messages-avatar" style={{ background: '#64748B' }}>
                        {p.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem', color: '#0F172A' }}>{p.name}</div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B', textTransform: 'capitalize' }}>{p.role}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="messages-thread">
              {activePartner ? (
                <>
                  <div className="messages-thread__header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div className="messages-avatar">{activePartner.name?.charAt(0).toUpperCase()}</div>
                      <div>
                        <div style={{ fontWeight: 700 }}>{activePartner.name}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748B', textTransform: 'capitalize' }}>
                          {activePartner.role}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="messages-thread__body">
                    {messages.length === 0 ? (
                      <div style={{ margin: 'auto', textAlign: 'center', color: '#94A3B8', fontSize: '0.9rem' }}>
                        No messages yet. Say hello to {activePartner.name}!
                      </div>
                    ) : (
                      messages.map((m) => {
                        const mine = String(m.sender) === String(user?._id);
                        return (
                          <div key={m._id} className={`msg-bubble ${mine ? 'msg-bubble--mine' : 'msg-bubble--theirs'}`}>
                            <div>{m.content}</div>
                            <div className="msg-bubble__time">
                              {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={bottomRef} />
                  </div>

                  <form className="messages-thread__form" onSubmit={handleSend}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder={`Message ${activePartner.name}...`}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary" disabled={sending || !draft.trim()} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Send size={16} />
                      <span>Send</span>
                    </button>
                  </form>
                </>
              ) : (
                <div style={{ margin: 'auto', color: '#64748B' }}>Select a contact to start messaging.</div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default MessagesPage;
