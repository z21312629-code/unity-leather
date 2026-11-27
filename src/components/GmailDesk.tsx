import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Inbox,
  LogOut,
  Mail,
  RefreshCw,
  Reply,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  clearCachedGmailToken,
  signInWithGoogleGmail,
  signOutGoogleGmail,
  subscribeGmailAuth,
} from '../lib/firebase';
import {
  GmailAuthExpiredError,
  listGmailMessages,
  sendGmailMessage,
  type GmailMessage,
} from '../services/gmailService';
import { GoogleSignInButton } from './GoogleSignInButton';

export interface GmailComposeDraft {
  to: string;
  subject: string;
  body: string;
  threadId?: string;
}

interface GmailDeskProps {
  initialDraft?: GmailComposeDraft | null;
  onClearDraft?: () => void;
  defaultQuery?: string;
  compact?: boolean;
}

export const GmailDesk: React.FC<GmailDeskProps> = ({
  initialDraft = null,
  onClearDraft,
  defaultQuery = '',
  compact = false,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [queryInput, setQueryInput] = useState(defaultQuery);
  const [messages, setMessages] = useState<GmailMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<GmailMessage | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [inboxError, setInboxError] = useState('');

  // Compose & mandatory confirmation modal state
  const [composeOpen, setComposeOpen] = useState(Boolean(initialDraft));
  const [toInput, setToInput] = useState(initialDraft?.to || '');
  const [subjectInput, setSubjectInput] = useState(initialDraft?.subject || '');
  const [bodyInput, setBodyInput] = useState(initialDraft?.body || '');
  const [replyThreadId, setReplyThreadId] = useState<string | undefined>(initialDraft?.threadId);
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendFeedback, setSendFeedback] = useState<string | null>(null);

  useEffect(() => {
    return subscribeGmailAuth((nextUser, nextToken) => {
      setUser(nextUser);
      setAccessToken(nextToken);
    });
  }, []);

  useEffect(() => {
    if (initialDraft) {
      setComposeOpen(true);
      setToInput(initialDraft.to);
      setSubjectInput(initialDraft.subject);
      setBodyInput(initialDraft.body);
      setReplyThreadId(initialDraft.threadId);
    }
  }, [initialDraft]);

  const fetchInbox = async (tokenToUse: string, q = queryInput) => {
    setLoadingMessages(true);
    setInboxError('');
    try {
      const items = await listGmailMessages(tokenToUse, q, compact ? 8 : 15);
      setMessages(items);
      if (items.length > 0 && !selectedMessage) {
        setSelectedMessage(items[0]);
      } else if (items.length === 0) {
        setSelectedMessage(null);
      }
    } catch (err: any) {
      if (err instanceof GmailAuthExpiredError) {
        clearCachedGmailToken();
        setInboxError('Your Google Gmail session expired. Please sign in again.');
      } else {
        setInboxError(err?.message || 'Unable to load Gmail messages.');
      }
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      void fetchInbox(accessToken);
    } else {
      setMessages([]);
      setSelectedMessage(null);
    }
  }, [accessToken]);

  const handleGoogleLogin = async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithGoogleGmail();
    } catch (err: any) {
      setAuthError(err?.message || 'Google Sign-In failed. Please allow the popup and retry.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDisconnect = async () => {
    await signOutGoogleGmail();
    setMessages([]);
    setSelectedMessage(null);
    setSendFeedback(null);
  };

  const handleReplyToSelected = () => {
    if (!selectedMessage) return;
    const emailMatch = selectedMessage.from.match(/<([^>]+)>/);
    const replyAddress = emailMatch ? emailMatch[1] : selectedMessage.from;
    const nextSubject = selectedMessage.subject.toLowerCase().startsWith('re:')
      ? selectedMessage.subject
      : `Re: ${selectedMessage.subject}`;

    setToInput(replyAddress);
    setSubjectInput(nextSubject);
    setBodyInput(
      `\n\n---\nOn ${selectedMessage.date || 'earlier'}, ${selectedMessage.from} wrote:\n> ${selectedMessage.snippet}`
    );
    setReplyThreadId(selectedMessage.threadId);
    setComposeOpen(true);
    setSendFeedback(null);
  };

  const handleRequestSend = (e: React.FormEvent) => {
    e.preventDefault();
    setInboxError('');
    setSendFeedback(null);
    if (!toInput.trim() || !subjectInput.trim() || !bodyInput.trim()) {
      setInboxError('Please enter recipient email, subject, and message body before sending.');
      return;
    }
    setConfirmSendOpen(true);
  };

  const handleConfirmSend = async () => {
    if (!accessToken) return;
    setSending(true);
    setInboxError('');
    try {
      await sendGmailMessage(accessToken, {
        to: toInput,
        subject: subjectInput,
        body: bodyInput,
        threadId: replyThreadId,
      });
      setConfirmSendOpen(false);
      setComposeOpen(false);
      setToInput('');
      setSubjectInput('');
      setBodyInput('');
      setReplyThreadId(undefined);
      onClearDraft?.();
      setSendFeedback('Email sent via Gmail successfully.');
      void fetchInbox(accessToken);
    } catch (err: any) {
      setConfirmSendOpen(false);
      if (err instanceof GmailAuthExpiredError) {
        clearCachedGmailToken();
        setInboxError('Your Google Gmail session expired. Please sign in again.');
      } else {
        setInboxError(err?.message || 'Failed to send email via Gmail.');
      }
    } finally {
      setSending(false);
    }
  };

  if (!accessToken) {
    return (
      <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <Mail className="w-6 h-6 text-[#B58A4A] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              Connect Gmail for Unity Leather Correspondence
            </h2>
            <p className="text-sm text-[#382318]/85 leading-relaxed max-w-2xl">
              Sign in with your Google account to read customer inquiries and send order
              confirmation or support emails directly through Gmail. Emails are never sent without
              your explicit confirmation.
            </p>
          </div>
        </div>

        {authError && (
          <div role="alert" className="p-3.5 bg-[#F7F3EC] border border-[#24150F] text-xs text-[#24150F]">
            {authError}
          </div>
        )}

        <div>
          <GoogleSignInButton
            onClick={handleGoogleLogin}
            disabled={authBusy}
            label={authBusy ? 'Connecting Google Account...' : 'Sign in with Google'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Connected Account Header */}
      <div className="bg-white border border-[#E9DFD1] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#24150F] text-[#E5B82E] flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#24150F]">
              {user?.displayName || 'Connected Gmail Account'}
            </div>
            <div className="text-xs text-[#382318]/80">{user?.email}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void fetchInbox(accessToken)}
            disabled={loadingMessages}
            className="px-3.5 py-2 border border-[#E9DFD1] bg-[#F7F3EC] text-xs font-semibold text-[#24150F] hover:border-[#24150F] inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingMessages ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setComposeOpen((prev) => !prev);
              setSendFeedback(null);
            }}
            className="px-4 py-2 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] inline-flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{composeOpen ? 'Close Composer' : 'Compose Email'}</span>
          </button>
          <button
            type="button"
            onClick={handleDisconnect}
            className="px-3.5 py-2 border border-[#E9DFD1] text-xs font-medium text-[#382318] hover:border-[#24150F] inline-flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {sendFeedback && (
        <div className="p-3.5 bg-white border border-[#B58A4A] text-xs text-[#24150F] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#B58A4A] shrink-0" />
          <span>{sendFeedback}</span>
        </div>
      )}

      {inboxError && (
        <div role="alert" className="p-3.5 bg-white border border-[#24150F] text-xs text-[#24150F]">
          {inboxError}
        </div>
      )}

      {/* Email Composer */}
      {composeOpen && (
        <form
          onSubmit={handleRequestSend}
          className="bg-white border border-[#B58A4A] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E9DFD1]">
            <h3 className="font-display text-xl font-semibold text-[#24150F]">
              Compose Gmail Message
            </h3>
            <button
              type="button"
              onClick={() => {
                setComposeOpen(false);
                onClearDraft?.();
              }}
              aria-label="Close email composer"
              className="text-[#382318]/70 hover:text-[#24150F]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                Recipient Email *
              </label>
              <input
                type="email"
                required
                value={toInput}
                onChange={(e) => setToInput(e.target.value)}
                placeholder="customer@example.com"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2 text-sm text-[#24150F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                Subject *
              </label>
              <input
                type="text"
                required
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                placeholder="Unity Leather Order Update"
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2 text-sm text-[#24150F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
              Message Body *
            </label>
            <textarea
              rows={5}
              required
              value={bodyInput}
              onChange={(e) => setBodyInput(e.target.value)}
              placeholder="Write your message..."
              className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3.5 py-2.5 text-sm text-[#24150F]"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setComposeOpen(false);
                onClearDraft?.();
              }}
              className="px-4 py-2 border border-[#E9DFD1] text-xs font-semibold text-[#382318]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Review & Send Email</span>
            </button>
          </div>
        </form>
      )}

      {/* Search + Inbox Split View */}
      <div className="bg-white border border-[#E9DFD1] overflow-hidden">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchInbox(accessToken, queryInput);
          }}
          className="p-3.5 bg-[#F7F3EC] border-b border-[#E9DFD1] flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#B58A4A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search Gmail (e.g. Unity Leather, order, from:...)"
              className="w-full bg-white border border-[#E9DFD1] pl-9 pr-3 py-2 text-sm text-[#24150F] focus:outline-none focus:border-[#24150F]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
          >
            Search
          </button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#E9DFD1] max-h-[420px] overflow-y-auto divide-y divide-[#E9DFD1]">
            {loadingMessages && messages.length === 0 ? (
              <div className="p-6 text-xs text-[#382318]/75">Loading Gmail messages...</div>
            ) : messages.length === 0 ? (
              <div className="p-6 text-center space-y-2 text-xs text-[#382318]/75">
                <Inbox className="w-6 h-6 mx-auto text-[#B58A4A]" />
                <div>No matching Gmail messages found.</div>
              </div>
            ) : (
              messages.map((msg) => {
                const active = selectedMessage?.id === msg.id;
                const unread = msg.labelIds.includes('UNREAD');
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedMessage(msg)}
                    className={`w-full text-left p-4 transition-colors ${
                      active ? 'bg-[#F7F3EC]' : 'bg-white hover:bg-[#F7F3EC]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs truncate ${
                          unread ? 'font-bold text-[#24150F]' : 'font-medium text-[#382318]'
                        }`}
                      >
                        {msg.from}
                      </span>
                      {unread && (
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-[#B58A4A]/20 text-[#24150F] font-semibold shrink-0">
                          New
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#24150F] truncate">
                      {msg.subject}
                    </div>
                    <div className="mt-0.5 text-xs text-[#382318]/75 line-clamp-2">
                      {msg.snippet}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7 p-5 sm:p-6 min-h-[260px]">
            {selectedMessage ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E9DFD1]">
                  <div className="space-y-1">
                    <h4 className="font-display text-2xl font-semibold text-[#24150F]">
                      {selectedMessage.subject}
                    </h4>
                    <div className="text-xs text-[#382318]">
                      <strong>From:</strong> {selectedMessage.from}
                    </div>
                    {selectedMessage.to && (
                      <div className="text-xs text-[#382318]/80">
                        <strong>To:</strong> {selectedMessage.to}
                      </div>
                    )}
                    {selectedMessage.date && (
                      <div className="text-[11px] text-[#382318]/70">{selectedMessage.date}</div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleReplyToSelected}
                    className="px-3.5 py-2 border border-[#24150F] text-[#24150F] text-xs font-semibold uppercase tracking-wider hover:bg-[#24150F] hover:text-[#F7F3EC] inline-flex items-center gap-1.5"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </button>
                </div>

                <div className="text-sm text-[#252321] whitespace-pre-wrap leading-relaxed max-h-[300px] overflow-y-auto">
                  {selectedMessage.bodyText || selectedMessage.snippet}
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#382318]/70 py-12">
                Select an email from the list to read its contents or reply.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mandatory Explicit Confirmation Dialog Before Sending Email */}
      {confirmSendOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gmail-confirm-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#24150F] max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 id="gmail-confirm-title" className="font-display text-2xl font-semibold text-[#24150F]">
              Confirm Sending Email via Gmail
            </h3>
            <p className="text-xs text-[#382318] leading-relaxed">
              You are about to send an email from <strong>{user?.email}</strong>. Review the details
              below before sending:
            </p>
            <div className="bg-[#F7F3EC] border border-[#E9DFD1] p-3.5 space-y-1.5 text-xs text-[#24150F]">
              <div>
                <strong>To:</strong> {toInput}
              </div>
              <div>
                <strong>Subject:</strong> {subjectInput}
              </div>
              <div className="pt-1.5 border-t border-[#E9DFD1] whitespace-pre-wrap max-h-36 overflow-y-auto text-[#382318]">
                {bodyInput}
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={sending}
                onClick={() => setConfirmSendOpen(false)}
                className="px-4 py-2 border border-[#E9DFD1] text-xs font-semibold text-[#382318] hover:border-[#24150F]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() => void handleConfirmSend()}
                className="px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] disabled:opacity-60"
              >
                {sending ? 'Sending...' : 'Confirm & Send Email'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
