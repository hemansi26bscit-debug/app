import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CheckCheck,
  MessageSquare,
  Radio,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { Conversation, UserMode } from '../types/job';

interface MessagingViewProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  userMode: UserMode;
  currentUserName: string;
  typingInfo: { conversationId: string; senderRole: UserMode; senderName: string } | null;
  onSelectConversation: (conversationId: string) => void;
  onSendMessage: (conversationId: string, text: string) => void;
  onTyping: (conversationId: string) => void;
  onMarkRead: (conversationId: string) => void;
  onSeedConversations: () => void;
  onInspectJob: (jobId: string) => void;
}

const CANDIDATE_QUICK_REPLIES = [
  'Thank you! I am very excited about this role.',
  'I am available for an interview this week.',
  'Could you share more details about the team?',
];

const RECRUITER_QUICK_REPLIES = [
  'Thanks for applying! Your profile stood out to our team.',
  'Are you available for a 45-minute video interview this week?',
  'We would love to move your application to the shortlist.',
];

export function MessagingView({
  conversations,
  activeConversationId,
  userMode,
  currentUserName,
  typingInfo,
  onSelectConversation,
  onSendMessage,
  onTyping,
  onMarkRead,
  onSeedConversations,
  onInspectJob,
}: MessagingViewProps) {
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(activeConversationId));
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const sortedConversations = useMemo(
    () => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt),
    [conversations]
  );

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sortedConversations;
    return sortedConversations.filter((conv) =>
      [
        conv.jobTitle,
        conv.companyName,
        conv.candidateName,
        conv.recruiterName,
        conv.messages[conv.messages.length - 1]?.text ?? '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [sortedConversations, search]);

  const activeConversation = useMemo(() => {
    if (activeConversationId) {
      const match = conversations.find((c) => c.id === activeConversationId);
      if (match) return match;
    }
    return filteredConversations[0] ?? null;
  }, [activeConversationId, conversations, filteredConversations]);

  useEffect(() => {
    if (activeConversation) {
      onMarkRead(activeConversation.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConversation?.id, activeConversation?.messages.length, userMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeConversation?.messages.length, activeConversation?.id, typingInfo]);

  const getUnreadCount = (conv: Conversation) =>
    conv.messages.filter((msg) =>
      userMode === 'candidate'
        ? msg.senderRole === 'recruiter' && !msg.readByCandidate
        : msg.senderRole === 'candidate' && !msg.readByRecruiter
    ).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || !activeConversation) return;
    onSendMessage(activeConversation.id, clean);
    setDraft('');
  };

  const quickReplies =
    userMode === 'candidate' ? CANDIDATE_QUICK_REPLIES : RECRUITER_QUICK_REPLIES;

  const isOtherTyping =
    activeConversation &&
    typingInfo &&
    typingInfo.conversationId === activeConversation.id &&
    typingInfo.senderRole !== userMode;

  return (
    <section className="messaging-page" aria-label="Real-time messaging">
      <div className="section-header" style={{ marginBottom: 14 }}>
        <div>
          <h2>Messages</h2>
          <p>
            Real-time conversations between{' '}
            <strong>{userMode === 'candidate' ? 'you and employers' : 'you and candidates'}</strong>.
          </p>
        </div>
        <span className="live-sync-pill">
          <Radio size={13} />
          <span>Live cross-tab sync ({userMode === 'candidate' ? 'Candidate' : 'Recruiter'})</span>
        </span>
      </div>

      {conversations.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <MessageSquare size={28} />
          </div>
          <h3>No conversations yet</h3>
          <p>
            Start messaging directly from any applicant row, candidate profile, or application card — or load sample threads to test instant Candidate ↔ Recruiter chat.
          </p>
          <button type="button" className="btn btn-primary btn-lg" onClick={onSeedConversations}>
            <Sparkles size={16} /> Start Sample Conversations
          </button>
        </div>
      ) : (
        <div className={`chat-shell ${mobileShowThread ? 'show-thread' : ''}`}>
          {/* Left conversation sidebar */}
          <aside className="chat-sidebar" aria-label="Conversations list">
            <div className="chat-sidebar-header">
              <div className="saved-search-box" style={{ maxWidth: 'none', padding: '7px 11px' }}>
                <Search size={15} style={{ color: 'var(--blue-600)', flexShrink: 0 }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search messages or roles…"
                  aria-label="Search conversations"
                />
                {search && (
                  <button
                    type="button"
                    className="clear-input-btn"
                    aria-label="Clear message search"
                    onClick={() => setSearch('')}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </div>

            <div className="chat-list">
              {filteredConversations.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
                  No matching conversations.
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isActive = activeConversation?.id === conv.id;
                  const unread = getUnreadCount(conv);
                  const lastMsg = conv.messages[conv.messages.length - 1];
                  const peerName =
                    userMode === 'candidate' ? conv.companyName : conv.candidateName;
                  const peerInitials =
                    userMode === 'candidate'
                      ? conv.companyInitials
                      : conv.candidateName
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((p) => p[0]?.toUpperCase())
                          .join('');

                  return (
                    <button
                      key={conv.id}
                      type="button"
                      className={`chat-conv-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        onSelectConversation(conv.id);
                        setMobileShowThread(true);
                      }}
                    >
                      <div className="chat-conv-avatar">{peerInitials || 'J'}</div>
                      <div className="chat-conv-body">
                        <div className="chat-conv-top">
                          <strong>{peerName}</strong>
                          <span className="chat-conv-time tabular">
                            {lastMsg?.timestamp ?? ''}
                          </span>
                        </div>
                        <div className="chat-conv-role">{conv.jobTitle}</div>
                        <div className="chat-conv-preview-row">
                          <span className="chat-conv-preview">
                            {lastMsg
                              ? `${lastMsg.senderRole === userMode ? 'You: ' : ''}${lastMsg.text}`
                              : 'No messages yet'}
                          </span>
                          {unread > 0 && <span className="nav-badge tabular">{unread}</span>}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right active thread */}
          <div className="chat-main">
            {activeConversation ? (
              <>
                <header className="chat-main-header">
                  <div className="chat-header-left">
                    <button
                      type="button"
                      className="icon-btn chat-back-btn"
                      aria-label="Back to conversations"
                      onClick={() => setMobileShowThread(false)}
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <div className="chat-conv-avatar lg">
                      {userMode === 'candidate'
                        ? activeConversation.companyInitials
                        : activeConversation.candidateName
                            .split(' ')
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((p) => p[0]?.toUpperCase())
                            .join('')}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <h3>
                          {userMode === 'candidate'
                            ? activeConversation.companyName
                            : activeConversation.candidateName}
                        </h3>
                        <BadgeCheck size={15} className="verified-icon" />
                      </div>
                      <div className="chat-header-sub">
                        <Briefcase size={12} />
                        <span>{activeConversation.jobTitle}</span>
                        <span>·</span>
                        <span>
                          {userMode === 'candidate'
                            ? `Recruiter: ${activeConversation.recruiterName}`
                            : activeConversation.candidateEmail}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onInspectJob(activeConversation.jobId)}
                  >
                    View Role
                  </button>
                </header>

                <div className="chat-messages">
                  <div className="chat-demo-banner">
                    Tip: Open JOBORA in a second browser tab, switch to{' '}
                    <strong>{userMode === 'candidate' ? 'Recruiter' : 'Candidate'}</strong>{' '}
                    mode, and reply — messages sync instantly in real time.
                  </div>

                  {activeConversation.messages.map((msg) => {
                    const isMine = msg.senderRole === userMode;
                    const readByOther =
                      userMode === 'candidate' ? msg.readByRecruiter : msg.readByCandidate;

                    return (
                      <div
                        key={msg.id}
                        className={`chat-bubble-row ${isMine ? 'mine' : 'theirs'}`}
                      >
                        <div className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                          <span className="chat-sender-name">
                            {isMine ? `You (${currentUserName.split(' ')[0]})` : msg.senderName}
                          </span>
                          <p>{msg.text}</p>
                          <div className="chat-bubble-meta tabular">
                            <span>{msg.timestamp}</span>
                            {isMine && (
                              <CheckCheck
                                size={13}
                                style={{
                                  color: readByOther ? '#bfdbfe' : 'rgba(255,255,255,0.55)',
                                }}
                                aria-label={readByOther ? 'Read' : 'Sent'}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {isOtherTyping && (
                    <div className="chat-bubble-row theirs">
                      <div className="chat-typing-pill">
                        <span>{typingInfo.senderName} is typing</span>
                        <span className="typing-dots" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Quick replies */}
                <div className="chat-quick-replies">
                  {quickReplies.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      className="filter-chip"
                      onClick={() => onSendMessage(activeConversation.id, reply)}
                    >
                      {reply}
                    </button>
                  ))}
                </div>

                {/* Composer */}
                <form className="chat-composer" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      onTyping(activeConversation.id);
                    }}
                    placeholder={`Message ${
                      userMode === 'candidate'
                        ? activeConversation.recruiterName
                        : activeConversation.candidateName
                    }…`}
                    aria-label="Type your message"
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!draft.trim()}
                  >
                    <Send size={15} /> Send
                  </button>
                </form>
              </>
            ) : (
              <div className="empty-state" style={{ border: 'none', margin: 'auto' }}>
                <h3>Select a conversation</h3>
                <p>Pick a thread from the left to view and reply in real time.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
