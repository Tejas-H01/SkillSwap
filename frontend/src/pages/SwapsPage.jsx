import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Layers, Check, X, Trash2, Star, Calendar, MessageSquare,
  AlertCircle, Video, ExternalLink, Link2, RefreshCw, MessageCircle, Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// ─── Meeting Link Modal ────────────────────────────────────────────────────────
function MeetingLinkModal({ swap, onClose, onSaved }) {
  const [link, setLink] = useState(swap.meeting_link || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleOpenMeetNew = () => {
    window.open('https://meet.new', '_blank', 'noopener,noreferrer');
  };

  const handleSave = async () => {
    setError('');
    const trimmed = link.trim();
    if (!trimmed) {
      setError('Please paste a meeting link before saving.');
      return;
    }
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      setError('Meeting link must start with http:// or https://');
      return;
    }
    setSaving(true);
    try {
      const res = await axios.patch(`/swaps/${swap.id}/meeting-link`, {
        meeting_link: trimmed
      });
      if (res.data.success) {
        onSaved(res.data.data.meeting_link);
        onClose();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.detail || 'Error saving meeting link.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-100 shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex justify-between items-center bg-slate-50 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-indigo-600" />
            <h3 className="text-lg font-extrabold text-slate-900">Create Online Session</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Step 1 — Create Meet */}
          <div>
            <p className="text-sm text-slate-600 mb-3">
              Create a free Google Meet for your skill exchange session.
            </p>
            <button
              onClick={handleOpenMeetNew}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg font-bold text-sm shadow-sm transition-colors"
            >
              <ExternalLink className="h-4 w-4" />
              Create Meet Link
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-slate-400 font-semibold">
                Then paste the link below
              </span>
            </div>
          </div>

          {/* Step 2 — Paste URL */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Meeting Link
            </label>
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-slate-400 flex-shrink-0" />
              <input
                type="url"
                value={link}
                onChange={(e) => { setLink(e.target.value); setError(''); }}
                placeholder="https://meet.google.com/abc-defg-hij"
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            {error && (
              <p className="text-red-600 text-xs font-semibold mt-2">{error}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-1">
            <button
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-semibold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2 rounded-lg font-bold text-sm shadow-sm transition-colors"
            >
              {saving ? 'Saving...' : 'Save Meeting Link'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── End Session Modal ────────────────────────────────────────────────────────
function EndSessionModal({ onClose, onConfirm, loading }) {
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full border border-slate-100 shadow-2xl p-6 text-center animate-in fade-in zoom-in duration-200">
        <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="h-6 w-6 text-red-600" />
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 mb-2">End Session?</h3>
        <p className="text-sm text-slate-500 mb-6">
          Are you sure you want to end this skill exchange session? Once ended, both participants can leave feedback.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-sm transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-sm shadow-sm transition-colors disabled:opacity-60"
          >
            {loading ? 'Ending...' : 'Yes, End Session'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Chat Modal ───────────────────────────────────────────────────────────────
function ChatModal({ swap, onClose, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = React.useRef(null);
  const messagesContainerRef = React.useRef(null);
  const lastScrollRef = React.useRef(true);

  const otherUsername = swap.sender_id === currentUserId ? swap.receiver_username : swap.sender_username;

  useEffect(() => {
    fetchConversation(); // Initial fetch

    const interval = setInterval(() => {
      fetchConversation();
    }, 3000);

    return () => clearInterval(interval);
  }, [swap.id]);

  useEffect(() => {
    if (lastScrollRef.current) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const fetchConversation = async () => {
    try {
      const res = await axios.get(`/swaps/${swap.id}/conversation`);
      setMessages(res.data.messages || []);
    } catch (err) {
      setError('Failed to load conversation.');
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = (e) => {
    const container = e.currentTarget;
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    lastScrollRef.current = isNearBottom;
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const res = await axios.post(`/swaps/${swap.id}/messages`, {
        content: newMessage.trim()
      });
      setMessages([...messages, res.data]);
      setNewMessage('');
      lastScrollRef.current = true;
    } catch (err) {
      alert('Error sending message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full border border-slate-100 shadow-2xl overflow-hidden flex flex-col h-[500px]">
        {/* Header */}
        <div className="flex justify-between items-center bg-slate-50 border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{otherUsername}</h3>
              <p className="text-[10px] font-semibold text-slate-500">
                {swap.sender_offered_skill} ↔ {swap.sender_wanted_skill}
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={messagesContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 bg-slate-50 flex flex-col gap-3"
        >
          {loading ? (
            <div className="flex justify-center py-8"><RefreshCw className="h-5 w-5 animate-spin text-slate-400" /></div>
          ) : messages.length === 0 ? (
            <div className="text-center my-auto px-4">
              <MessageCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600">Start chatting with your swap partner.</p>
              <p className="text-[10px] text-slate-500 mt-1">Discuss your skill exchange, timing, meeting platform, or anything else you need to coordinate.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_id === currentUserId;
              return (
                <div key={msg.id} className={`flex flex-col max-w-[80%] ${isMine ? 'self-end items-end' : 'self-start items-start'}`}>
                  <span className="text-[10px] text-slate-400 font-semibold mb-0.5 px-1">
                    {isMine ? 'You' : otherUsername}
                  </span>
                  <div className={`px-3 py-2 rounded-xl text-sm ${isMine ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'}`}>
                    {msg.content}
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-slate-100">
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Message..."
              className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || sending}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white p-2 rounded-full transition-colors flex items-center justify-center h-[38px] w-[38px] flex-shrink-0"
            >
              <Send className="h-4 w-4 ml-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Meeting Section (inline in accepted swap card) ────────────────────────────
function MeetingSection({ swap, currentUserId, onLinkUpdated, onSwapUpdated }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [endModalOpen, setEndModalOpen] = useState(false);
  const [chatModalOpen, setChatModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [currentLink, setCurrentLink] = useState(swap.meeting_link || null);
  const [concluding, setConcluding] = useState(false);

  // Rating state (inline)
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingError, setRatingError] = useState('');
  const [showHeart, setShowHeart] = useState(false); // For small heart animation

  const handleSaved = (newLink) => {
    setCurrentLink(newLink);
    onLinkUpdated(swap.id, newLink);
    setToast('Meeting link saved.');
    setTimeout(() => setToast(''), 3000);
  };

  const handleJoin = () => {
    if (currentLink) {
      window.open(currentLink, '_blank', 'noopener,noreferrer');
    }
  };

  const handleEndSession = async () => {
    setConcluding(true);
    try {
      const res = await axios.patch(`/swaps/${swap.id}/conclude`);
      if (res.data.success) {
        onSwapUpdated(swap.id, { session_concluded: true });
        setEndModalOpen(false);
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Error concluding session.');
    } finally {
      setConcluding(false);
    }
  };

  const submitRating = async (e) => {
    e.preventDefault();
    setRatingError('');
    setSubmittingRating(true);

    try {
      const res = await axios.post('/ratings/', {
        swap_id: swap.id,
        rating: ratingStars,
        comment: ratingComment.trim() || null
      });

      if (res.data.success) {
        setShowHeart(true);
        setTimeout(() => {
          setShowHeart(false);
          onSwapUpdated(swap.id, { has_rated: true });
        }, 1500); // 1.5s heart animation then update state to Rated
      }
    } catch (err) {
      setRatingError(err.response?.data?.detail || 'Error submitting rating.');
    } finally {
      setSubmittingRating(false);
    }
  };

  return (
    <>
      <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">

        {/* Chat Section */}
        {!swap.session_concluded && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <MessageCircle className="h-4 w-4 text-indigo-500" />
                <h4 className="text-sm font-bold text-slate-800">Chat & Coordinate</h4>
              </div>
              <p className="text-xs text-slate-500">
                Talk directly with your swap partner and arrange your exchange however you want.
              </p>
            </div>
            <button
              onClick={() => setChatModalOpen(true)}
              className="flex-shrink-0 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors w-full sm:w-auto"
            >
              Open Chat
            </button>
          </div>
        )}

        {/* Meeting Section Container */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <Video className="h-3.5 w-3.5 text-indigo-500" />
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Meeting</span>
            </div>
            {swap.session_concluded && (
              <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                <Check className="h-3.5 w-3.5" />
                Session Concluded
              </span>
            )}
          </div>

          {swap.session_concluded ? (
            /* Concluded State & Feedback Form */
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              {!swap.has_rated ? (
                <form onSubmit={submitRating} className="relative">
                  {showHeart && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-lg animate-in fade-in duration-150">
                      <div className="animate-bounce">
                        <Star className="h-16 w-16 text-amber-400 fill-amber-400 drop-shadow-md" />
                      </div>
                    </div>
                  )}

                  <p className="text-sm font-bold text-slate-800 mb-3 text-center">
                    Leave feedback for {swap.sender_username === swap.receiver_username ? "your partner" : "your partner"}
                  </p>
                  {ratingError && (
                    <div className="mb-3 text-xs text-red-600 font-semibold text-center">{ratingError}</div>
                  )}

                  <div className="flex justify-center space-x-2 mb-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingStars(star)}
                        className="focus:outline-none transition-transform active:scale-95"
                      >
                        <Star className={`h-8 w-8 ${star <= ratingStars ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={ratingComment}
                    onChange={(e) => setRatingComment(e.target.value)}
                    placeholder="How was the session?"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm h-16 resize-none mb-3"
                    maxLength={500}
                  />
                  <button
                    type="submit"
                    disabled={submittingRating}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold py-2 rounded-lg text-sm shadow-sm transition-colors"
                  >
                    {submittingRating ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 text-emerald-700">
                  <Star className="h-8 w-8 fill-emerald-500 text-emerald-500 mb-2" />
                  <p className="text-sm font-bold">Feedback Submitted</p>
                  <p className="text-xs text-emerald-600 mt-1">Thank you for your review!</p>
                </div>
              )}
            </div>
          ) : currentLink ? (
            /* Link exists state */
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="bg-white border border-indigo-200 rounded-lg p-1.5 flex-shrink-0">
                  <Video className="h-4 w-4 text-indigo-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-indigo-900">Google Meet</p>
                  <p className="text-[10px] text-indigo-500 font-semibold">Meeting link added</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 flex-shrink-0 justify-end">
                <button
                  onClick={handleJoin}
                  className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Join
                </button>
                <button
                  onClick={() => setModalOpen(true)}
                  className="flex items-center gap-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Change Link
                </button>
                <button
                  onClick={() => setEndModalOpen(true)}
                  className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                  End Session
                </button>
              </div>
            </div>
          ) : (
            /* Empty state */
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center">
              <Video className="h-5 w-5 text-slate-300 mx-auto mb-1.5" />
              <p className="text-xs font-semibold text-slate-500">No meeting link added yet.</p>
              <p className="text-[10px] text-slate-400 mt-0.5 mb-3">
                Create a Google Meet and add the link so both participants can join.
              </p>
              <button
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors"
              >
                <Video className="h-3.5 w-3.5" />
                Create Meet Link
              </button>
            </div>
          )}

          {/* Success toast */}
          {toast && (
            <div className="mt-2 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold px-3 py-2 rounded-lg">
              {toast}
            </div>
          )}
        </div>{/* end Meeting Section Container */}
      </div>

      {modalOpen && (
        <MeetingLinkModal
          swap={{ ...swap, meeting_link: currentLink }}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {endModalOpen && (
        <EndSessionModal
          onClose={() => setEndModalOpen(false)}
          onConfirm={handleEndSession}
          loading={concluding}
        />
      )}

      {chatModalOpen && (
        <ChatModal
          swap={swap}
          currentUserId={currentUserId}
          onClose={() => setChatModalOpen(false)}
        />
      )}
    </>
  );
}

// ─── Main SwapsPage ────────────────────────────────────────────────────────────
export default function SwapsPage() {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('incoming'); // incoming / sent
  const [statusFilter, setStatusFilter] = useState('pending'); // pending / accepted / rejected

  const fetchSwaps = async () => {
    try {
      const res = await axios.get('/swaps/');
      setSwaps(res.data);
    } catch (err) {
      console.error("Error fetching swaps", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSwaps();
  }, []);

  // Optimistically update meeting_link in local state without refetching
  const handleMeetingLinkUpdated = (swapId, newLink) => {
    setSwaps(prev =>
      prev.map(s => s.id === swapId ? { ...s, meeting_link: newLink } : s)
    );
  };

  // Optimistically update swap properties (like session_concluded or has_rated)
  const handleSwapUpdated = (swapId, updates) => {
    setSwaps(prev =>
      prev.map(s => s.id === swapId ? { ...s, ...updates } : s)
    );
  };

  const handleStatusChange = async (swapId, newStatus) => {
    try {
      const res = await axios.patch(`/swaps/${swapId}`, { status: newStatus });
      if (res.data.success) {
        fetchSwaps();
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Error changing status.');
    }
  };

  const handleCancelRequest = async (swapId) => {
    if (!confirm('Are you sure you want to cancel and delete this request?')) return;
    try {
      const res = await axios.delete(`/swaps/${swapId}`);
      if (res.data.success) {
        fetchSwaps();
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Error deleting request.');
    }
  };


  // Filter swaps based on active tab and status
  const filteredSwaps = swaps.filter((s) => {
    const isIncoming = s.receiver_id === user.id;
    const isSent = s.sender_id === user.id;

    if (activeTab === 'incoming' && !isIncoming) return false;
    if (activeTab === 'sent' && !isSent) return false;

    return s.status === statusFilter;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900">Exchange Swap Requests</h3>
          <p className="text-slate-500 text-xs mt-1">Manage proposed skill exchanges and rate completed sessions.</p>
        </div>

        {/* Toggle tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'incoming' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-950'
              }`}
          >
            Incoming Requests
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'sent' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-950'
              }`}
          >
            Sent Requests
          </button>
        </div>
      </div>

      {/* Sub-filters (Status) */}
      <div className="flex space-x-2 border-b border-slate-200 pb-px">
        {['pending', 'accepted', 'rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all capitalize ${statusFilter === s
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-xl p-6 h-28 animate-pulse" />
          ))}
        </div>
      ) : filteredSwaps.length > 0 ? (
        <div className="space-y-4">
          {filteredSwaps.map((swap) => {
            const otherUsername = activeTab === 'incoming' ? swap.sender_username : swap.receiver_username;
            return (
              <div
                key={swap.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
              >
                {/* Top row: info + actions */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-extrabold text-slate-900">{otherUsername}</span>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full capitalize">
                        {swap.status}
                      </span>
                    </div>

                    {/* Skills description */}
                    <div className="text-xs text-slate-600 flex items-center flex-wrap gap-2">
                      <span>You'll teach: <span className="font-extrabold text-indigo-700">{activeTab === 'incoming' ? swap.sender_wanted_skill : swap.sender_offered_skill}</span></span>
                      <span className="text-slate-300">|</span>
                      <span>You'll learn: <span className="font-extrabold text-purple-700">{activeTab === 'incoming' ? swap.sender_offered_skill : swap.sender_wanted_skill}</span></span>
                    </div>

                    {swap.optional_message && (
                      <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 p-2.5 rounded-lg flex items-start gap-1.5 max-w-xl">
                        <MessageSquare className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                        <p className="italic">"{swap.optional_message}"</p>
                      </div>
                    )}

                    <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-semibold">
                      <Calendar className="h-3 w-3" />
                      <span>Sent on {new Date(swap.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                    {/* Incoming pending actions */}
                    {activeTab === 'incoming' && swap.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(swap.id, 'accepted')}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-sm flex items-center space-x-1 transition-colors"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Accept</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(swap.id, 'rejected')}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    {/* Sent pending actions */}
                    {activeTab === 'sent' && swap.status === 'pending' && (
                      <button
                        onClick={() => handleCancelRequest(swap.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 px-3.5 py-1.5 rounded-lg text-xs font-bold border border-red-100 flex items-center space-x-1 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete Request</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Meeting Section — only for accepted swaps */}
                {swap.status === 'accepted' && (
                  <MeetingSection
                    swap={swap}
                    currentUserId={user.id}
                    onLinkUpdated={handleMeetingLinkUpdated}
                    onSwapUpdated={handleSwapUpdated}
                  />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 shadow-sm">
          <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <h4 className="font-bold text-slate-800">No Swap Requests Found</h4>
          <p className="text-xs text-slate-500 mt-1">There are no swap requests matching this category.</p>
        </div>
      )}

    </div>
  );
}
