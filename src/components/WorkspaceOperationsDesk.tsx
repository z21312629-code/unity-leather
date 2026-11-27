import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { OrderRecord, Product } from '../types';
import {
  clearCachedGmailToken,
  signInWithGoogleGmail,
  signOutGoogleGmail,
  subscribeGmailAuth,
} from '../lib/firebase';
import {
  WorkspaceAuthExpiredError,
  appendOrdersToSheet,
  createCalendarEvent,
  createOrdersSpreadsheet,
  createUnityFeedbackForm,
  deleteCalendarEvent,
  getFormDetailsAndResponses,
  getSpreadsheetMeta,
  listCalendarEvents,
  listDriveForms,
  listDriveSpreadsheets,
  readSheetValues,
  type CalendarEventItem,
  type DriveFileSummary,
  type GoogleFormDetail,
  type SpreadsheetMeta,
} from '../services/workspaceService';
import { GoogleSignInButton } from './GoogleSignInButton';

interface WorkspaceOperationsDeskProps {
  orders?: OrderRecord[];
  products?: Product[];
  storeAddress?: string;
  compact?: boolean;
  initialSection?: 'calendar' | 'sheets' | 'forms';
}

type ConfirmActionState =
  | { kind: 'delete-event'; event: CalendarEventItem }
  | { kind: 'append-sheet'; meta: SpreadsheetMeta; tabName: string; rowCount: number }
  | null;

function defaultDateTimeLocal(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setHours(15, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const WorkspaceOperationsDesk: React.FC<WorkspaceOperationsDeskProps> = ({
  orders = [],
  products = [],
  storeAddress = '5th Floor, Nahar Market, Town Hall, Barishal',
  compact = false,
  initialSection = 'calendar',
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [section, setSection] = useState<'calendar' | 'sheets' | 'forms'>(initialSection);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [confirmAction, setConfirmAction] = useState<ConfirmActionState>(null);
  const [mutating, setMutating] = useState(false);

  // Calendar State
  const [events, setEvents] = useState<CalendarEventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [eventTitle, setEventTitle] = useState('Unity Leather — Showroom Fitting & Pickup');
  const [eventWhen, setEventWhen] = useState(defaultDateTimeLocal);
  const [eventLocation, setEventLocation] = useState(storeAddress);
  const [eventNotes, setEventNotes] = useState('');

  // Sheets State
  const [sheetFiles, setSheetFiles] = useState<DriveFileSummary[]>([]);
  const [loadingSheets, setLoadingSheets] = useState(false);
  const [newSheetTitle, setNewSheetTitle] = useState('Unity Leather — Orders & Inventory');
  const [selectedSheetMeta, setSelectedSheetMeta] = useState<SpreadsheetMeta | null>(null);
  const [selectedTabName, setSelectedTabName] = useState('');
  const [sheetRows, setSheetRows] = useState<string[][]>([]);

  // Forms State
  const [formFiles, setFormFiles] = useState<DriveFileSummary[]>([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [newFormTitle, setNewFormTitle] = useState('Unity Leather — Customer Sizing & Feedback');
  const [selectedForm, setSelectedForm] = useState<GoogleFormDetail | null>(null);

  useEffect(() => {
    return subscribeGmailAuth((nextUser, nextToken) => {
      setUser(nextUser);
      setAccessToken(nextToken);
    });
  }, []);

  const handleApiError = (err: unknown, fallback: string) => {
    if (err instanceof WorkspaceAuthExpiredError) {
      clearCachedGmailToken();
      setErrorMessage('Your Google Workspace session expired. Please sign in again.');
    } else {
      setErrorMessage(err instanceof Error ? err.message : fallback);
    }
  };

  const loadCalendar = async (token: string) => {
    setLoadingEvents(true);
    setErrorMessage('');
    try {
      const items = await listCalendarEvents(token, compact ? 8 : 15);
      setEvents(items);
    } catch (err) {
      handleApiError(err, 'Unable to load Google Calendar events.');
    } finally {
      setLoadingEvents(false);
    }
  };

  const loadSheets = async (token: string) => {
    setLoadingSheets(true);
    setErrorMessage('');
    try {
      const files = await listDriveSpreadsheets(token);
      setSheetFiles(files);
      if (files.length > 0 && !selectedSheetMeta) {
        await openSpreadsheet(token, files[0].id);
      }
    } catch (err) {
      handleApiError(err, 'Unable to load Google Sheets.');
    } finally {
      setLoadingSheets(false);
    }
  };

  const openSpreadsheet = async (token: string, spreadsheetId: string) => {
    setLoadingSheets(true);
    setErrorMessage('');
    try {
      const meta = await getSpreadsheetMeta(token, spreadsheetId);
      setSelectedSheetMeta(meta);
      const firstTab = meta.sheetTitles[0] || '';
      setSelectedTabName(firstTab);
      if (firstTab) {
        const rows = await readSheetValues(token, meta.spreadsheetId, firstTab);
        setSheetRows(rows);
      } else {
        setSheetRows([]);
      }
    } catch (err) {
      handleApiError(err, 'Unable to open Google Sheet.');
    } finally {
      setLoadingSheets(false);
    }
  };

  const loadTabRows = async (token: string, spreadsheetId: string, tabName: string) => {
    setSelectedTabName(tabName);
    setLoadingSheets(true);
    try {
      const rows = await readSheetValues(token, spreadsheetId, tabName);
      setSheetRows(rows);
    } catch (err) {
      handleApiError(err, 'Unable to read spreadsheet tab.');
    } finally {
      setLoadingSheets(false);
    }
  };

  const loadForms = async (token: string) => {
    setLoadingForms(true);
    setErrorMessage('');
    try {
      const files = await listDriveForms(token);
      setFormFiles(files);
      if (files.length > 0 && !selectedForm) {
        const detail = await getFormDetailsAndResponses(token, files[0].id);
        setSelectedForm(detail);
      }
    } catch (err) {
      handleApiError(err, 'Unable to load Google Forms.');
    } finally {
      setLoadingForms(false);
    }
  };

  useEffect(() => {
    if (!accessToken) {
      setEvents([]);
      setSheetFiles([]);
      setSelectedSheetMeta(null);
      setSheetRows([]);
      setFormFiles([]);
      setSelectedForm(null);
      return;
    }
    if (section === 'calendar') {
      void loadCalendar(accessToken);
    } else if (section === 'sheets' && !compact) {
      void loadSheets(accessToken);
    } else if (section === 'forms' && !compact) {
      void loadForms(accessToken);
    }
  }, [accessToken, section]);

  const handleSignIn = async () => {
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
    setStatusMessage(null);
    setErrorMessage('');
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken || !eventTitle.trim()) return;
    setMutating(true);
    setErrorMessage('');
    setStatusMessage(null);
    try {
      await createCalendarEvent(accessToken, {
        summary: eventTitle,
        location: eventLocation,
        description: eventNotes,
        startDateTime: eventWhen,
      });
      setEventNotes('');
      setStatusMessage('Appointment scheduled on your Google Calendar.');
      await loadCalendar(accessToken);
    } catch (err) {
      handleApiError(err, 'Unable to schedule Google Calendar event.');
    } finally {
      setMutating(false);
    }
  };

  const handleCreateSpreadsheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setMutating(true);
    setErrorMessage('');
    setStatusMessage(null);
    try {
      const created = await createOrdersSpreadsheet(accessToken, newSheetTitle, orders, products);
      setSelectedSheetMeta(created);
      const firstTab = created.sheetTitles[0] || '';
      setSelectedTabName(firstTab);
      if (firstTab) {
        setSheetRows(await readSheetValues(accessToken, created.spreadsheetId, firstTab));
      }
      setSheetFiles(await listDriveSpreadsheets(accessToken));
      setStatusMessage(`Created "${created.title}" with ${orders.length} order(s) and ${products.length} product(s).`);
    } catch (err) {
      handleApiError(err, 'Unable to create Google Sheet.');
    } finally {
      setMutating(false);
    }
  };

  const handleCreateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setMutating(true);
    setErrorMessage('');
    setStatusMessage(null);
    try {
      const created = await createUnityFeedbackForm(accessToken, newFormTitle);
      setSelectedForm(created);
      setFormFiles(await listDriveForms(accessToken));
      setStatusMessage(`Created Google Form "${created.title}" with Unity Leather sizing questions.`);
    } catch (err) {
      handleApiError(err, 'Unable to create Google Form.');
    } finally {
      setMutating(false);
    }
  };

  const handleConfirmMutation = async () => {
    if (!accessToken || !confirmAction) return;
    setMutating(true);
    setErrorMessage('');
    setStatusMessage(null);
    try {
      if (confirmAction.kind === 'delete-event') {
        await deleteCalendarEvent(accessToken, confirmAction.event.id);
        setStatusMessage(`Removed "${confirmAction.event.summary}" from Google Calendar.`);
        setConfirmAction(null);
        await loadCalendar(accessToken);
      } else if (confirmAction.kind === 'append-sheet') {
        const count = await appendOrdersToSheet(
          accessToken,
          confirmAction.meta.spreadsheetId,
          confirmAction.tabName,
          orders
        );
        const rows = await readSheetValues(
          accessToken,
          confirmAction.meta.spreadsheetId,
          confirmAction.tabName
        );
        setSheetRows(rows);
        setStatusMessage(`Appended ${count} order row(s) to "${confirmAction.tabName}".`);
        setConfirmAction(null);
      }
    } catch (err) {
      setConfirmAction(null);
      handleApiError(err, 'Operation failed.');
    } finally {
      setMutating(false);
    }
  };

  if (!accessToken) {
    return (
      <div className="bg-white border border-[#E9DFD1] p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <Calendar className="w-6 h-6 text-[#B58A4A] shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-[#24150F]">
              {compact
                ? 'Schedule a Barishal Showroom Visit on Google Calendar'
                : 'Connect Google Calendar, Sheets & Forms'}
            </h2>
            <p className="text-sm text-[#382318]/85 leading-relaxed max-w-2xl">
              {compact
                ? 'Sign in with Google to schedule a shoe fitting or pickup appointment at our Nahar Market, Barishal showroom directly on your Google Calendar.'
                : 'Sign in with your Google account to manage showroom appointments in Google Calendar, sync order and inventory sheets in Google Sheets, and collect customer feedback with Google Forms.'}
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
            onClick={handleSignIn}
            disabled={authBusy}
            label={authBusy ? 'Connecting Google Account...' : 'Sign in with Google'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Connected Header + Sub-tabs */}
      <div className="bg-white border border-[#E9DFD1] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#24150F] text-[#E5B82E] flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#24150F]">
              {user?.displayName || 'Connected Google Workspace'}
            </div>
            <div className="text-xs text-[#382318]/80">{user?.email}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact && (
            <>
              <button
                type="button"
                onClick={() => setSection('calendar')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border ${
                  section === 'calendar'
                    ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                    : 'bg-[#F7F3EC] text-[#24150F] border-[#E9DFD1]'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                onClick={() => setSection('sheets')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border ${
                  section === 'sheets'
                    ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                    : 'bg-[#F7F3EC] text-[#24150F] border-[#E9DFD1]'
                }`}
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Sheets</span>
              </button>
              <button
                type="button"
                onClick={() => setSection('forms')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border ${
                  section === 'forms'
                    ? 'bg-[#24150F] text-[#F7F3EC] border-[#24150F]'
                    : 'bg-[#F7F3EC] text-[#24150F] border-[#E9DFD1]'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Forms</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDisconnect}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E9DFD1] text-xs font-semibold uppercase tracking-wider text-[#382318] hover:border-[#24150F]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 bg-white border border-[#B58A4A] text-xs text-[#24150F] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#B58A4A] shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="p-3.5 bg-[#F7F3EC] border border-[#24150F] text-xs text-[#24150F]">
          {errorMessage}
        </div>
      )}

      {/* ==================== GOOGLE CALENDAR ==================== */}
      {section === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleCreateEvent}
            className="lg:col-span-5 bg-white border border-[#E9DFD1] p-5 space-y-4"
          >
            <h3 className="font-display text-xl font-semibold text-[#24150F]">
              Schedule Showroom Appointment
            </h3>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                Event Title
              </label>
              <input
                type="text"
                required
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                Date & Time
              </label>
              <input
                type="datetime-local"
                required
                value={eventWhen}
                onChange={(e) => setEventWhen(e.target.value)}
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                Location
              </label>
              <input
                type="text"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                placeholder="Preferred size (EU 41/42), model, or order ID..."
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F]"
              />
            </div>
            <button
              type="submit"
              disabled={mutating}
              className="w-full py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] disabled:opacity-50"
            >
              {mutating ? 'Saving Event...' : 'Add to Google Calendar'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E9DFD1]">
            <div className="px-5 py-3.5 border-b border-[#E9DFD1] bg-[#F7F3EC] flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#24150F]">
                Upcoming Calendar Events
              </span>
              <button
                type="button"
                onClick={() => accessToken && void loadCalendar(accessToken)}
                disabled={loadingEvents}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#382318] hover:text-[#24150F]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingEvents ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
            {loadingEvents ? (
              <div className="p-6 text-xs text-[#382318]/75">Loading calendar events...</div>
            ) : events.length === 0 ? (
              <div className="p-6 text-xs text-[#382318]/75">
                No upcoming events found on your primary Google Calendar.
              </div>
            ) : (
              <div className="divide-y divide-[#E9DFD1]">
                {events.map((ev) => (
                  <div key={ev.id} className="p-4 flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="font-semibold text-sm text-[#24150F]">{ev.summary}</div>
                      <div className="text-xs text-[#382318]/80 tabular-nums">
                        {ev.start ? new Date(ev.start).toLocaleString() : 'Scheduled'}
                      </div>
                      {ev.location && (
                        <div className="text-xs text-[#382318]/70 truncate">{ev.location}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {ev.htmlLink && (
                        <a
                          href={ev.htmlLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 border border-[#E9DFD1] text-[#382318] hover:border-[#24150F]"
                          aria-label="Open in Google Calendar"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ kind: 'delete-event', event: ev })}
                        className="p-1.5 border border-[#E9DFD1] text-[#382318] hover:text-red-700 hover:border-red-700"
                        aria-label={`Delete ${ev.summary}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== GOOGLE SHEETS ==================== */}
      {section === 'sheets' && !compact && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateSpreadsheet}
            className="bg-white border border-[#E9DFD1] p-5 flex flex-wrap items-end gap-3"
          >
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                New Orders & Catalog Spreadsheet Title
              </label>
              <input
                type="text"
                required
                value={newSheetTitle}
                onChange={(e) => setNewSheetTitle(e.target.value)}
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F]"
              />
            </div>
            <button
              type="submit"
              disabled={mutating}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{mutating ? 'Creating Sheet...' : 'Export Storefront to New Sheet'}</span>
            </button>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white border border-[#E9DFD1]">
              <div className="px-4 py-3 border-b border-[#E9DFD1] bg-[#F7F3EC] flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#24150F]">
                  Your Google Sheets
                </span>
                <button
                  type="button"
                  onClick={() => accessToken && void loadSheets(accessToken)}
                  className="text-xs font-semibold text-[#382318]"
                >
                  Refresh
                </button>
              </div>
              {loadingSheets && sheetFiles.length === 0 ? (
                <div className="p-4 text-xs text-[#382318]/75">Loading spreadsheets...</div>
              ) : sheetFiles.length === 0 ? (
                <div className="p-4 text-xs text-[#382318]/75">
                  No Google Sheets found yet. Export a new sheet above.
                </div>
              ) : (
                <div className="divide-y divide-[#E9DFD1] max-h-96 overflow-y-auto">
                  {sheetFiles.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => accessToken && void openSpreadsheet(accessToken, f.id)}
                      className={`w-full text-left p-3.5 hover:bg-[#F7F3EC]/70 ${
                        selectedSheetMeta?.spreadsheetId === f.id ? 'bg-[#F7F3EC]' : ''
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#24150F] truncate">{f.name}</div>
                      {f.modifiedTime && (
                        <div className="text-[11px] text-[#382318]/65 mt-0.5">
                          Updated {new Date(f.modifiedTime).toLocaleDateString()}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-8 bg-white border border-[#E9DFD1] p-5 space-y-4">
              {selectedSheetMeta ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E9DFD1]">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#24150F]">
                        {selectedSheetMeta.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <label className="text-xs text-[#382318]/80">Sheet Tab:</label>
                        <select
                          value={selectedTabName}
                          onChange={(e) =>
                            accessToken &&
                            void loadTabRows(
                              accessToken,
                              selectedSheetMeta.spreadsheetId,
                              e.target.value
                            )
                          }
                          className="bg-[#F7F3EC] border border-[#E9DFD1] px-2.5 py-1 text-xs text-[#24150F]"
                        >
                          {selectedSheetMeta.sheetTitles.map((tab) => (
                            <option key={tab} value={tab}>
                              {tab}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {orders.length > 0 && selectedTabName && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              kind: 'append-sheet',
                              meta: selectedSheetMeta,
                              tabName: selectedTabName,
                              rowCount: orders.length,
                            })
                          }
                          className="px-3.5 py-2 bg-[#B58A4A] text-[#24150F] text-xs font-semibold uppercase tracking-wider"
                        >
                          Append {orders.length} Order(s)
                        </button>
                      )}
                      {selectedSheetMeta.spreadsheetUrl && (
                        <a
                          href={selectedSheetMeta.spreadsheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-2 border border-[#E9DFD1] text-xs font-semibold text-[#24150F]"
                        >
                          <span>Open Sheet</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>

                  {sheetRows.length === 0 ? (
                    <div className="text-xs text-[#382318]/75">This sheet tab is currently empty.</div>
                  ) : (
                    <div className="overflow-x-auto border border-[#E9DFD1]">
                      <table className="w-full text-left text-xs">
                        <tbody>
                          {sheetRows.slice(0, 15).map((row, idx) => (
                            <tr
                              key={idx}
                              className={idx === 0 ? 'bg-[#F7F3EC] font-semibold' : 'border-t border-[#E9DFD1]'}
                            >
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-3 py-2 whitespace-nowrap">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-xs text-[#382318]/75">
                  Select a spreadsheet from Drive or export a new Unity Leather sheet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== GOOGLE FORMS ==================== */}
      {section === 'forms' && !compact && (
        <div className="space-y-5">
          <form
            onSubmit={handleCreateForm}
            className="bg-white border border-[#E9DFD1] p-5 flex flex-wrap items-end gap-3"
          >
            <div className="flex-1 min-w-[220px]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#24150F] mb-1">
                New Customer Sizing & Feedback Form Title
              </label>
              <input
                type="text"
                required
                value={newFormTitle}
                onChange={(e) => setNewFormTitle(e.target.value)}
                className="w-full bg-[#F7F3EC] border border-[#E9DFD1] px-3 py-2 text-sm text-[#24150F]"
              />
            </div>
            <button
              type="submit"
              disabled={mutating}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{mutating ? 'Creating Form...' : 'Create Customer Feedback Form'}</span>
            </button>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white border border-[#E9DFD1]">
              <div className="px-4 py-3 border-b border-[#E9DFD1] bg-[#F7F3EC] flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#24150F]">
                  Your Google Forms
                </span>
                <button
                  type="button"
                  onClick={() => accessToken && void loadForms(accessToken)}
                  className="text-xs font-semibold text-[#382318]"
                >
                  Refresh
                </button>
              </div>
              {loadingForms && formFiles.length === 0 ? (
                <div className="p-4 text-xs text-[#382318]/75">Loading Google Forms...</div>
              ) : formFiles.length === 0 ? (
                <div className="p-4 text-xs text-[#382318]/75">
                  No Google Forms found yet. Create a customer feedback form above.
                </div>
              ) : (
                <div className="divide-y divide-[#E9DFD1] max-h-96 overflow-y-auto">
                  {formFiles.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={async () => {
                        if (!accessToken) return;
                        setLoadingForms(true);
                        try {
                          setSelectedForm(await getFormDetailsAndResponses(accessToken, f.id));
                        } catch (err) {
                          handleApiError(err, 'Unable to load form details.');
                        } finally {
                          setLoadingForms(false);
                        }
                      }}
                      className={`w-full text-left p-3.5 hover:bg-[#F7F3EC]/70 ${
                        selectedForm?.formId === f.id ? 'bg-[#F7F3EC]' : ''
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#24150F] truncate">{f.name}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-8 bg-white border border-[#E9DFD1] p-5 space-y-4">
              {selectedForm ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E9DFD1]">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#24150F]">
                        {selectedForm.title}
                      </h3>
                      {selectedForm.description && (
                        <p className="text-xs text-[#382318]/80 mt-1">{selectedForm.description}</p>
                      )}
                    </div>
                    {selectedForm.responderUri && (
                      <a
                        href={selectedForm.responderUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider"
                      >
                        <span>Open Responder Form</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#24150F]">
                        Questions ({selectedForm.questions.length})
                      </div>
                      <ul className="space-y-1.5 text-xs">
                        {selectedForm.questions.map((q) => (
                          <li key={q.itemId} className="p-2.5 bg-[#F7F3EC] border border-[#E9DFD1]">
                            <div className="font-medium text-[#24150F]">{q.title}</div>
                            <div className="text-[11px] text-[#382318]/65">{q.kind}</div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#24150F]">
                        Submitted Responses ({selectedForm.responses.length})
                      </div>
                      {selectedForm.responses.length === 0 ? (
                        <div className="p-3 bg-[#F7F3EC] border border-[#E9DFD1] text-xs text-[#382318]/75">
                          No customer submissions yet. Share the responder link to collect feedback.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {selectedForm.responses.map((resp) => (
                            <div
                              key={resp.responseId}
                              className="p-3 bg-[#F7F3EC] border border-[#E9DFD1] text-xs space-y-1"
                            >
                              <div className="text-[11px] text-[#382318]/65">
                                {resp.lastSubmittedTime
                                  ? new Date(resp.lastSubmittedTime).toLocaleString()
                                  : resp.responseId}
                              </div>
                              {resp.answers.map((a) => (
                                <div key={a.questionId} className="text-[#24150F]">
                                  {a.values.join(', ')}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-xs text-[#382318]/75">
                  Select a Google Form from Drive or create a Unity Leather feedback form.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Explicit Confirmation Modal for Mutating/Destructive Workspace Operations */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#24150F]/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#E9DFD1] max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#24150F]">
                {confirmAction.kind === 'delete-event'
                  ? 'Confirm Calendar Event Removal'
                  : 'Confirm Google Sheet Update'}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                aria-label="Cancel action"
                className="text-[#382318] hover:text-[#24150F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#382318] leading-relaxed">
              {confirmAction.kind === 'delete-event'
                ? `Are you sure you want to permanently remove "${confirmAction.event.summary}" (${confirmAction.event.start ? new Date(confirmAction.event.start).toLocaleString() : 'scheduled'}) from your Google Calendar?`
                : `Append ${confirmAction.rowCount} Unity Leather order row(s) to "${confirmAction.meta.title}" (tab: "${confirmAction.tabName}")?`}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 border border-[#E9DFD1] text-xs font-semibold uppercase tracking-wider text-[#24150F]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={mutating}
                onClick={handleConfirmMutation}
                className="px-4 py-2 bg-[#24150F] text-[#F7F3EC] text-xs font-semibold uppercase tracking-wider hover:bg-[#382318] disabled:opacity-50"
              >
                {mutating
                  ? 'Processing...'
                  : confirmAction.kind === 'delete-event'
                    ? 'Confirm Delete'
                    : 'Confirm Append'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
