import 'server-only';

type Cell = { type: string; value?: string };
export type SqlResult = { cols?: Array<{ name: string }>; rows?: Cell[][]; affected_row_count?: number };

export async function executePrivateSql(sql: string, values: Array<string | null> = []): Promise<SqlResult> {
  const url = process.env.TURSO_DATABASE_URL;
  const token = process.env.TURSO_AUTH_TOKEN;
  if (!url || !token) throw new Error('TURSO_NOT_CONFIGURED');
  const endpoint = url.replace(/^libsql:\/\//, 'https://').replace(/\/$/, '');
  let parsed: URL;
  try { parsed = new URL(endpoint); } catch { throw new Error('TURSO_INVALID_URL'); }
  if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.turso.io')) throw new Error('TURSO_INVALID_URL');
  const args = values.map(value => value === null ? { type: 'null' } : { type: 'text', value });
  const response = await fetch(`${endpoint}/v2/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: [{ type: 'execute', stmt: { sql, args, want_rows: true } }, { type: 'close' }] }),
    cache: 'no-store', signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? 'TURSO_TOKEN_REJECTED' : 'TURSO_REQUEST_FAILED');
  const data: { results?: Array<{ type?: string; error?: { message?: string; code?: string }; response?: { result?: SqlResult } }> } = await response.json();
  const first = data.results?.[0];
  if (first?.type !== 'ok' || !first.response?.result) {
    const detail = first?.error?.message ?? '';
    if (sql.includes('ALTER TABLE fpp_posts') || sql.includes('l.id AS business_id')) {
      const identifier = detail.match(/(?:no such (?:column|table)|near):?\s*["']?([a-zA-Z_][a-zA-Z0-9_.]*)/i)?.[1];
      const code = first?.error?.code;
      console.error('FPP SQL failed:', code && /^[A-Z0-9_]+$/.test(code) ? code : 'unknown', identifier ?? '');
    }
    if (/no such table:\s*(?:main\.)?restaurant_employment_status\b/i.test(detail)) throw new Error('TURSO_EMPLOYMENT_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_profile_media\b/i.test(detail)) throw new Error('TURSO_MEDIA_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_profile_details\b/i.test(detail)) throw new Error('TURSO_DETAILS_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_logos\b/i.test(detail)) throw new Error('TURSO_LOGOS_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_menu_references\b/i.test(detail)) throw new Error('TURSO_REFERENCES_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_owners\b/i.test(detail)) throw new Error('TURSO_OWNERS_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_menu_items\b/i.test(detail)) throw new Error('TURSO_ITEMS_NOT_MIGRATED');
    if (/readonly|read.only|not authorized|SQLITE_AUTH/i.test(detail)) throw new Error('TURSO_WRITE_DENIED');
    if (/no such table:\s*(?:main\.)?restaurant_verified_contacts\b/i.test(detail)) throw new Error('TURSO_VERIFIED_CONTACTS_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_pro_plans\b/i.test(detail)) throw new Error('TURSO_PRO_PLANS_NOT_MIGRATED');
    if (/no such table:\s*(?:main\.)?restaurant_comment_replies\b/i.test(detail)) throw new Error('TURSO_COMMENT_REPLIES_NOT_MIGRATED');
    if (/duplicate column name:\s*(?:body_(?:en|pt)|under_review)\b/i.test(detail)) throw new Error('TURSO_COMMENT_TRANSLATION_ALREADY_MIGRATED');
    if (/no such column:\s*c\.under_review\b/i.test(detail)) throw new Error('TURSO_COMMENT_REVIEW_NOT_MIGRATED');
    if (/no such column:\s*r\.body_(?:en|pt)\b/i.test(detail)) throw new Error('TURSO_REPLY_TRANSLATION_NOT_MIGRATED');
    if (/no such column:\s*c\.body_(?:en|pt)\b/i.test(detail)) throw new Error('TURSO_COMMENT_TRANSLATION_NOT_MIGRATED');
    if (/duplicate column name:\s*(?:cover_photo_url|menu_photo_url|description_en|opening_hours_en|availability|name_en|offer_price|confirmed_at|profile_tier|is_active)\b/i.test(detail)) throw new Error('TURSO_COVER_ALREADY_MIGRATED');
    if (/no such column:\s*v\.is_active\b/i.test(detail)) throw new Error('TURSO_VERIFICATION_ACTIVE_NOT_MIGRATED');
    if (/no such column:\s*p\.profile_tier\b/i.test(detail)) throw new Error('TURSO_PLAN_NOT_MIGRATED');
    if (/no such column:\s*p\.cover_photo_url\b/i.test(detail)) throw new Error('TURSO_COVER_NOT_MIGRATED');
    if (/no such column:\s*p\.menu_photo_url\b/i.test(detail)) throw new Error('TURSO_MENU_NOT_MIGRATED');
    if (/no such column:\s*d\.(?:description_en|opening_hours_en)\b/i.test(detail)) throw new Error('TURSO_TRANSLATIONS_NOT_MIGRATED');
    if (/no such column:\s*m\.availability\b/i.test(detail)) throw new Error('TURSO_AVAILABILITY_NOT_MIGRATED');
    if (/no such column:\s*m\.illustration_id\b/i.test(detail)) throw new Error('TURSO_MENU_ILLUSTRATION_NOT_MIGRATED');
    if (/no such column:\s*m\.confirmed_at\b/i.test(detail)) throw new Error('TURSO_MENU_CONFIRMATION_NOT_MIGRATED');
    if (/no such column:\s*m\.name_en\b/i.test(detail)) throw new Error('TURSO_MENU_NAMES_NOT_MIGRATED');
    if (/no such column|has no column/i.test(detail)) throw new Error('TURSO_SCHEMA_MISMATCH');
    throw new Error('TURSO_QUERY_FAILED');
  }
  return first.response.result;
}

export function sqlRows(result: SqlResult): Array<Record<string, string | null>> {
  return (result.rows ?? []).map(row => Object.fromEntries((result.cols ?? []).map((col, i) =>
    [col.name, row[i]?.type === 'null' ? null : row[i]?.value ?? '']
  )));
}
