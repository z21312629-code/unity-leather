import type { OrderRecord, Product } from '../types';

export class WorkspaceAuthExpiredError extends Error {
  constructor(message = 'Your Google Workspace session expired. Please sign in with Google again.') {
    super(message);
    this.name = 'WorkspaceAuthExpiredError';
  }
}

export interface CalendarEventItem {
  id: string;
  summary: string;
  description?: string;
  location?: string;
  start: string;
  end: string;
  htmlLink?: string;
}

export interface DriveFileSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SpreadsheetMeta {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
}

export interface FormQuestionSummary {
  itemId: string;
  title: string;
  kind: string;
}

export interface FormResponseSummary {
  responseId: string;
  lastSubmittedTime: string;
  answers: { questionId: string; values: string[] }[];
}

export interface GoogleFormDetail {
  formId: string;
  title: string;
  description: string;
  responderUri: string;
  questions: FormQuestionSummary[];
  responses: FormResponseSummary[];
}

async function handleGoogleResponse(res: Response, fallbackMessage: string) {
  if (res.status === 401 || res.status === 403) {
    throw new WorkspaceAuthExpiredError();
  }
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || fallbackMessage);
  }
  if (res.status === 204) return null;
  return res.json();
}

/* ==================== GOOGLE CALENDAR ==================== */

export async function listCalendarEvents(
  accessToken: string,
  maxResults = 15
): Promise<CalendarEventItem[]> {
  const params = new URLSearchParams({
    timeMin: new Date().toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: String(maxResults),
  });
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await handleGoogleResponse(res, 'Failed to load Google Calendar events.');
  const items = Array.isArray(data?.items) ? data.items : [];
  return items.map((ev: any) => ({
    id: String(ev.id),
    summary: String(ev.summary || '(Untitled Event)'),
    description: ev.description ? String(ev.description) : undefined,
    location: ev.location ? String(ev.location) : undefined,
    start: String(ev.start?.dateTime || ev.start?.date || ''),
    end: String(ev.end?.dateTime || ev.end?.date || ''),
    htmlLink: ev.htmlLink ? String(ev.htmlLink) : undefined,
  }));
}

export async function createCalendarEvent(
  accessToken: string,
  input: {
    summary: string;
    description?: string;
    location?: string;
    startDateTime: string;
    durationMinutes?: number;
  }
): Promise<CalendarEventItem> {
  const start = new Date(input.startDateTime);
  if (Number.isNaN(start.getTime())) {
    throw new Error('Please choose a valid event date and time.');
  }
  const end = new Date(start.getTime() + (input.durationMinutes || 45) * 60 * 1000);

  const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary: input.summary.trim(),
      description: input.description?.trim() || undefined,
      location: input.location?.trim() || undefined,
      start: { dateTime: start.toISOString() },
      end: { dateTime: end.toISOString() },
    }),
  });
  const ev = await handleGoogleResponse(res, 'Failed to create Google Calendar event.');
  return {
    id: String(ev.id),
    summary: String(ev.summary || input.summary),
    description: ev.description ? String(ev.description) : undefined,
    location: ev.location ? String(ev.location) : undefined,
    start: String(ev.start?.dateTime || ev.start?.date || ''),
    end: String(ev.end?.dateTime || ev.end?.date || ''),
    htmlLink: ev.htmlLink ? String(ev.htmlLink) : undefined,
  };
}

export async function deleteCalendarEvent(accessToken: string, eventId: string): Promise<void> {
  const safeId = encodeURIComponent(eventId.trim());
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${safeId}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  await handleGoogleResponse(res, 'Failed to remove Google Calendar event.');
}

/* ==================== GOOGLE SHEETS & DRIVE ==================== */

export async function listDriveSpreadsheets(accessToken: string): Promise<DriveFileSummary[]> {
  const params = new URLSearchParams({
    q: "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
    fields: 'files(id,name,modifiedTime,webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '20',
  });
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await handleGoogleResponse(res, 'Failed to list Google Sheets from Drive.');
  return Array.isArray(data?.files) ? data.files : [];
}

export async function getSpreadsheetMeta(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMeta> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${safeId}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await handleGoogleResponse(res, 'Failed to read spreadsheet metadata.');
  const sheetTitles = Array.isArray(data?.sheets)
    ? data.sheets.map((s: any) => String(s?.properties?.title || '')).filter(Boolean)
    : [];
  return {
    spreadsheetId: String(data.spreadsheetId || spreadsheetId),
    title: String(data?.properties?.title || 'Untitled Spreadsheet'),
    spreadsheetUrl: String(data?.spreadsheetUrl || ''),
    sheetTitles,
  };
}

export async function readSheetValues(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string
): Promise<string[][]> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const escapedTab = sheetTitle.replace(/'/g, "''");
  const range = encodeURIComponent(`'${escapedTab}'!A1:J40`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${safeId}/values/${range}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const data = await handleGoogleResponse(res, 'Failed to read Google Sheet rows.');
  return Array.isArray(data?.values) ? data.values : [];
}

export async function createOrdersSpreadsheet(
  accessToken: string,
  title: string,
  orders: OrderRecord[],
  products: Product[]
): Promise<SpreadsheetMeta> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: title.trim() || 'Unity Leather — Orders & Catalog' },
      sheets: [
        { properties: { title: 'Orders' } },
        { properties: { title: 'Catalog' } },
      ],
    }),
  });
  const created = await handleGoogleResponse(createRes, 'Failed to create Google Sheet.');
  const spreadsheetId = String(created.spreadsheetId);

  const orderRows = [
    ['Order ID', 'Created At', 'Customer', 'Phone', 'District', 'Delivery', 'Payment', 'Total (BDT)', 'Status'],
    ...orders.map((o) => [
      o.id,
      o.createdAt,
      o.customerName,
      o.phone,
      o.district,
      o.deliveryOption,
      o.paymentMethod,
      String(o.totalBdt),
      o.status,
    ]),
  ];

  const catalogRows = [
    ['SKU', 'Name', 'Category', 'Sourcing', 'Price (BDT)', 'Original Price', 'Stock Status'],
    ...products.map((p) => [
      p.sku,
      p.name,
      p.categoryLabel,
      p.sourcingModel,
      String(p.priceBdt),
      p.originalPriceBdt ? String(p.originalPriceBdt) : '',
      p.stockStatus,
    ]),
  ];

  const batchRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          { range: "'Orders'!A1", values: orderRows },
          { range: "'Catalog'!A1", values: catalogRows },
        ],
      }),
    }
  );
  await handleGoogleResponse(batchRes, 'Created sheet, but failed to write initial rows.');

  return {
    spreadsheetId,
    title: String(created?.properties?.title || title),
    spreadsheetUrl: String(created?.spreadsheetUrl || ''),
    sheetTitles: ['Orders', 'Catalog'],
  };
}

export async function appendOrdersToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  orders: OrderRecord[]
): Promise<number> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const escapedTab = sheetTitle.replace(/'/g, "''");
  const range = encodeURIComponent(`'${escapedTab}'!A1`);
  const rows = orders.map((o) => [
    o.id,
    o.createdAt,
    o.customerName,
    o.phone,
    o.district,
    o.deliveryOption,
    o.paymentMethod,
    String(o.totalBdt),
    o.status,
  ]);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${safeId}/values/${range}:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );
  await handleGoogleResponse(res, 'Failed to append order rows to Google Sheet.');
  return rows.length;
}

/* ==================== GOOGLE FORMS & DRIVE ==================== */

export async function listDriveForms(accessToken: string): Promise<DriveFileSummary[]> {
  const params = new URLSearchParams({
    q: "mimeType='application/vnd.google-apps.form' and trashed=false",
    fields: 'files(id,name,modifiedTime,webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '20',
  });
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await handleGoogleResponse(res, 'Failed to list Google Forms from Drive.');
  return Array.isArray(data?.files) ? data.files : [];
}

export async function getFormDetailsAndResponses(
  accessToken: string,
  formId: string
): Promise<GoogleFormDetail> {
  const safeFormId = encodeURIComponent(formId.trim());
  const [formRes, respRes] = await Promise.all([
    fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),
    fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}/responses`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),
  ]);

  const formData = await handleGoogleResponse(formRes, 'Failed to load Google Form definition.');
  const respData = await handleGoogleResponse(respRes, 'Failed to load Google Form responses.');

  const questions: FormQuestionSummary[] = Array.isArray(formData?.items)
    ? formData.items.map((item: any) => ({
        itemId: String(item.itemId || ''),
        title: String(item.title || 'Untitled Question'),
        kind: item.questionItem?.question?.choiceQuestion
          ? 'Choice'
          : item.questionItem?.question?.scaleQuestion
            ? 'Scale'
            : 'Text',
      }))
    : [];

  const responses: FormResponseSummary[] = Array.isArray(respData?.responses)
    ? respData.responses.map((r: any) => {
        const answersMap = r.answers || {};
        const answers = Object.entries(answersMap).map(([questionId, ans]: [string, any]) => ({
          questionId,
          values: Array.isArray(ans?.textAnswers?.answers)
            ? ans.textAnswers.answers.map((a: any) => String(a?.value || ''))
            : [],
        }));
        return {
          responseId: String(r.responseId || ''),
          lastSubmittedTime: String(r.lastSubmittedTime || r.createTime || ''),
          answers,
        };
      })
    : [];

  return {
    formId: String(formData.formId || formId),
    title: String(formData?.info?.title || 'Untitled Form'),
    description: String(formData?.info?.description || ''),
    responderUri: String(formData?.responderUri || ''),
    questions,
    responses,
  };
}

export async function createUnityFeedbackForm(
  accessToken: string,
  title: string
): Promise<GoogleFormDetail> {
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: title.trim() || 'Unity Leather — Sizing & Customer Feedback',
      },
    }),
  });
  const created = await handleGoogleResponse(createRes, 'Failed to create Google Form.');
  const safeFormId = encodeURIComponent(String(created.formId).trim());

  const batchRes = await fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          updateFormInfo: {
            info: {
              description:
                'Share your sizing experience, leather finish feedback, and delivery comments for Unity Leather (5th Floor, Nahar Market, Barishal).',
            },
            updateMask: 'description',
          },
        },
        {
          createItem: {
            item: {
              title: 'Customer Name & Phone or Order ID',
              questionItem: {
                question: {
                  required: true,
                  textQuestion: { paragraph: false },
                },
              },
            },
            location: { index: 0 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Which Unity Leather category did you purchase or try?',
              questionItem: {
                question: {
                  required: true,
                  choiceQuestion: {
                    type: 'RADIO',
                    options: [
                      { value: 'Formal Shoes' },
                      { value: 'Loafers / Tassel Loafers' },
                      { value: 'Casual Shoes' },
                      { value: 'Chelsea Boots' },
                      { value: 'Leather Sandals / Slippers' },
                    ],
                  },
                },
              },
            },
            location: { index: 1 },
          },
        },
        {
          createItem: {
            item: {
              title: 'How satisfied are you with the sizing & leather comfort? (1–5)',
              questionItem: {
                question: {
                  required: true,
                  scaleQuestion: { low: 1, high: 5, lowLabel: 'Poor Fit', highLabel: 'Perfect Fit' },
                },
              },
            },
            location: { index: 2 },
          },
        },
        {
          createItem: {
            item: {
              title: 'Additional sizing or delivery notes',
              questionItem: {
                question: {
                  required: false,
                  textQuestion: { paragraph: true },
                },
              },
            },
            location: { index: 3 },
          },
        },
      ],
    }),
  });
  await handleGoogleResponse(batchRes, 'Created form, but failed to add default questions.');

  return getFormDetailsAndResponses(accessToken, String(created.formId));
}
