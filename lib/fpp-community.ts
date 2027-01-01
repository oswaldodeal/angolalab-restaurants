import {communityTravelAgencies} from '@/lib/travel-agencies';
import 'server-only';

import { randomUUID } from 'node:crypto';

import { businessInterests } from '@/lib/business-interests';
import { pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { prepareFppBusinessProfiles } from '@/lib/fpp-business-profile';
import { emptyVisitorSettings, fppVisitorDetails } from '@/lib/fpp-visitor-settings';
import { prepareVisitorSettings, visiblePhoto } from '@/lib/fpp-visitor-storage';
import { prepareRestaurantDatabase, readRestaurantLogos, readProfileDetails } from '@/lib/restaurant-data';
import { prepareProfessionalProfiles } from '@/lib/professional-profile';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import type { FppPostStatus, FppPostType } from '@/lib/fpp-posts';

let preparation: Promise<void> | undefined;
export function prepareFppCommunity() {
  preparation ??= prepareFppTables().catch(error => { preparation = undefined; throw error; });
  return preparation;
}

async function prepareFppTables() {
  await prepareProfessionalProfiles();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS fpp_requests (
    user_id TEXT PRIMARY KEY NOT NULL REFERENCES professional_profiles(user_id),
    id TEXT UNIQUE NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('pending','approved','declined')),
    requested_at TEXT NOT NULL,
    reviewed_at TEXT
  )`);
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS fpp_posts (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL REFERENCES fpp_requests(user_id),
    kind TEXT NOT NULL CHECK(kind IN ('idea','question','project')),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    author_name TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('pending','published','declined','removed')),
    created_at TEXT NOT NULL,
    reviewed_at TEXT,
    published_at TEXT,
    restaurant_id TEXT,
    kind_override TEXT CHECK (kind_override = 'note'),
    extended_kind TEXT CHECK (extended_kind = 'literature'),
    post_type TEXT
  )`);
  const columns = async () => sqlRows(await executePrivateSql('PRAGMA table_info(fpp_posts)'));
  const existing = await columns();
  for (const [name, definition] of [
    ['restaurant_id', 'TEXT'],
    ['kind_override', "TEXT CHECK (kind_override = 'note')"],
    ['extended_kind', "TEXT CHECK (extended_kind = 'literature')"],
    ['post_type', 'TEXT'],
  ] as const) {
    if (existing.some(column => column.name === name)) continue;
    try {
      await executePrivateSql(`ALTER TABLE fpp_posts ADD COLUMN ${name} ${definition}`);
    } catch (error) {
      if (!(await columns()).some(column => column.name === name)) throw error;
    }
  }
  await executePrivateSql('CREATE INDEX IF NOT EXISTS fpp_posts_by_user ON fpp_posts(user_id, created_at DESC)');
  await executePrivateSql('CREATE INDEX IF NOT EXISTS fpp_posts_by_status ON fpp_posts(status, published_at DESC)');
}

type PostDraft = { kind: FppPostType; title: string; body: string };
export type FppPost = PostDraft & { id: string; author_name: string; status: FppPostStatus };
export async function getOwnFppPosts(userId: string) {
  await prepareFppCommunity();
  return sqlRows(await executePrivateSql(`SELECT id, COALESCE(post_type, extended_kind, kind_override, kind) AS kind, title, status FROM fpp_posts
    WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 30`, [userId])) as unknown as
    Array<Pick<FppPost, 'id' | 'kind' | 'title' | 'status'>>;
}

export async function submitFppPost(userId: string, id: string, post: PostDraft, contactKeys: string, restaurantId = '') {
  await prepareFppCommunity();
  if (restaurantId) await prepareRestaurantDatabase();
  const now = new Date().toISOString();

  // Existing post tables reference this row. Keep old decisions for history without using them as access gates.
  await executePrivateSql(`INSERT INTO fpp_requests (user_id, id, status, requested_at)
    SELECT user_id, ?, 'approved', ? FROM professional_profiles WHERE user_id = ? AND NOT ${pilotContactBlocked}
    ON CONFLICT(user_id) DO NOTHING`, [randomUUID(), now, userId, contactKeys]);

  const businessCheck = restaurantId ? `AND EXISTS (
    SELECT 1 FROM restaurant_owners o JOIN restaurant_listings l ON l.id = o.restaurant_id
    WHERE o.clerk_user_id = p.user_id AND l.id = ?)` : '';
  const authorName = restaurantId ? '(SELECT name FROM restaurant_listings WHERE id = ?)' : 'p.display_name';
  // The original table restricts kind to three values. Keep it and its dependent comments intact.
  const kindOverride = post.kind === 'note' ? post.kind : null;
  const extendedKind = post.kind === 'literature' ? post.kind : null;
  const legacyKind = post.kind === 'idea' || post.kind === 'question' || post.kind === 'project';
  const postType = legacyKind || kindOverride || extendedKind ? null : post.kind;
  const result = await executePrivateSql(`INSERT INTO fpp_posts (id, user_id, kind, title, body, author_name, status, created_at, restaurant_id, kind_override, extended_kind, post_type)
    SELECT ?, p.user_id, ?, ?, ?, ${authorName}, 'pending', ?, ?, ?, ?, ?
    FROM professional_profiles p JOIN fpp_requests r ON r.user_id = p.user_id
    WHERE p.user_id = ? AND NOT ${pilotContactBlocked} ${businessCheck}`,
  [id, legacyKind ? post.kind : 'idea', post.title, post.body, ...(restaurantId ? [restaurantId] : []), now, restaurantId, kindOverride, extendedKind, postType, userId, contactKeys, ...(restaurantId ? [restaurantId] : [])]);
  return Number(result.affected_row_count) === 1;
}

export async function getFppBusinesses(userId: string) {
  await prepareRestaurantDatabase();
  return sqlRows(await executePrivateSql(`SELECT l.id, l.name FROM restaurant_owners o
    JOIN restaurant_listings l ON l.id = o.restaurant_id
    WHERE o.clerk_user_id = ? ORDER BY l.name, l.id`, [userId])) as unknown as Array<{ id: string; name: string }>;
}

const fppBusinessJoin = `LEFT JOIN restaurant_listings l ON l.id = (
      SELECT CASE WHEN COUNT(*) = 1 THEN MIN(owned.id) END
      FROM restaurant_owners o JOIN restaurant_listings owned ON owned.id = o.restaurant_id
      WHERE o.clerk_user_id = p.user_id AND (
        owned.id = p.restaurant_id OR (p.restaurant_id IS NULL AND owned.name = p.author_name COLLATE NOCASE))
    )`;

type FeedPost = Omit<FppPost, 'status'> & {
  has_photo: '0' | '1';
  business_id: string | null;
  business_name: string | null;
  business_tier: 'basic' | 'verified' | 'pro' | null;
};

// Only personal-to-person follows affect the personal Community feed.
async function followedFppPeople(userId: string): Promise<string[]> {
  try {
    const rows = sqlRows(await executePrivateSql(
      "SELECT substr(target, 8) AS user_id FROM community_relationships WHERE source = ? AND substr(target, 1, 7) = 'person:'",
      ['person:' + userId],
    ));
    return rows.flatMap(row => row.user_id ? [row.user_id] : []);
  } catch {
    // The relationship table may not exist until the first follow. Keep the public feed available.
    return [];
  }
}

export async function getPublishedFppPosts(postId?: string, postType?: FppPostType, viewerUserId?: string) {
  await prepareFppCommunity();
  const followedPeople = viewerUserId && !postId ? await followedFppPeople(viewerUserId) : [];
  try {
    await prepareVisitorSettings();
    await prepareRestaurantDatabase();
    return await readFppFeed(postId, postType, followedPeople);
  } catch (error) {
    console.error('FPP feed enrichment failed:', error instanceof Error ? error.message : 'unknown');
    const rows = sqlRows(await executePrivateSql(`SELECT id, COALESCE(post_type, extended_kind, kind_override, kind) AS kind, title, body, author_name FROM fpp_posts
      WHERE status = 'published' AND COALESCE(restaurant_id, '') = ''
        ${postId ? 'AND id = ?' : postType ? 'AND COALESCE(post_type, extended_kind, kind_override, kind) = ?' : ''} ORDER BY published_at DESC, id DESC LIMIT 50`, postId ? [postId] : postType ? [postType] : []));
    return rows.map(row => ({ ...row, has_photo: '0', business_id: null, business_name: null, business_tier: null })) as FeedPost[];
  }
}

async function readFppFeed(postId?: string, postType?: FppPostType, followedPeople: string[] = []) {
  // Order before LIMIT so older followed posts are not lost from the priority group.
  // A restaurant linked to the same person remains a business publication.
  const priority = followedPeople.length
    ? 'CASE WHEN l.id IS NULL AND p.user_id IN (SELECT value FROM json_each(?)) THEN 0 ELSE 1 END, '
    : '';
  const values = postId ? [postId] : postType ? [postType] : [];
  if (followedPeople.length) values.push(JSON.stringify(followedPeople));
  return sqlRows(await executePrivateSql(`SELECT p.id, COALESCE(p.post_type, p.extended_kind, p.kind_override, p.kind) AS kind, p.title, p.body, p.author_name,
      CASE WHEN ${visiblePhoto} AND json_extract(s.preferences, '$.photo') <> '' THEN 1 ELSE 0 END AS has_photo,
      l.id AS business_id, l.name AS business_name,
      CASE WHEN l.id IS NULL THEN NULL
        WHEN COALESCE(v.is_active, 0) <> 1 OR COALESCE(v.verified_at, '') = '' OR
          COALESCE(v.public_address, '') = '' OR COALESCE(v.public_phone, '') = '' THEN 'basic'
        WHEN plans.profile_tier = 'pro' THEN 'pro' ELSE 'verified' END AS business_tier
    FROM fpp_posts p LEFT JOIN fpp_visitor_settings s ON s.user_id = p.user_id
    ${fppBusinessJoin}
    LEFT JOIN restaurant_verified_contacts v ON v.id = l.id
    LEFT JOIN restaurant_pro_plans plans ON plans.id = l.id
    WHERE p.status = 'published' AND (COALESCE(p.restaurant_id, '') = '' OR l.id IS NOT NULL) ${postId ? 'AND p.id = ?' : postType ? 'AND COALESCE(p.post_type, p.extended_kind, p.kind_override, p.kind) = ?' : ''} ORDER BY ${priority}p.published_at DESC, p.id DESC LIMIT 50`, values)) as unknown as FeedPost[];
}

export type FppDirectoryProfile = {
  id: string | null;
  name: string;
  profession: string;
  skills: string;
  languages: string;
  hasPhoto: boolean;
  logoUrl?: string;
  introductions: boolean;
  business?: true;
  travelAgency?: true;
  proVerified?: boolean;
  bio?: string;
  bioEn?: string;
  services?: string;
  interestIds?: string[];
};

let directoryLinksReady: Promise<unknown> | undefined;
export function prepareDirectoryLinks() {
  directoryLinksReady ??= executePrivateSql(`CREATE TABLE IF NOT EXISTS fpp_directory_links (
    user_id TEXT PRIMARY KEY NOT NULL REFERENCES professional_profiles(user_id),
    id TEXT UNIQUE NOT NULL
  )`).catch(error => { directoryLinksReady = undefined; throw error; });
  return directoryLinksReady;
}

let businessDirectoryLinksReady: Promise<unknown> | undefined;
function prepareBusinessDirectoryLinks() {
  businessDirectoryLinksReady ??= executePrivateSql(`CREATE TABLE IF NOT EXISTS fpp_business_directory_links (
    restaurant_id TEXT PRIMARY KEY NOT NULL REFERENCES restaurant_listings(id) ON DELETE CASCADE,
    id TEXT UNIQUE NOT NULL
  )`).catch(error => { businessDirectoryLinksReady = undefined; throw error; });
  return businessDirectoryLinksReady;
}

const directoryOptIn = "json_extract(s.preferences, '$.directoryDetails') = 1";
const profilePhotoFlag = `CASE WHEN ${visiblePhoto} AND json_extract(s.preferences, '$.photo') <> '' THEN 1 ELSE 0 END`;

export async function getFppDirectory(): Promise<FppDirectoryProfile[]> {
  await prepareFppCommunity();
  await prepareVisitorSettings();
  await prepareRestaurantDatabase();
  await prepareFppBusinessProfiles();
  await prepareDirectoryLinks();
  await executePrivateSql(`INSERT INTO fpp_directory_links (user_id, id)
    SELECT s.user_id, lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-' ||
      hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(6)))
    FROM fpp_visitor_settings s WHERE ${directoryOptIn}
      AND NOT EXISTS (SELECT 1 FROM fpp_directory_links d WHERE d.user_id = s.user_id)
      AND NOT EXISTS (SELECT 1 FROM fpp_posts p WHERE p.user_id = s.user_id)
    ON CONFLICT(user_id) DO NOTHING`);


  await prepareBusinessDirectoryLinks();
  await executePrivateSql(`INSERT INTO fpp_business_directory_links (restaurant_id, id)
    SELECT b.restaurant_id, lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-' ||
      hex(randomblob(2)) || '-' || hex(randomblob(2)) || '-' || hex(randomblob(6)))
    FROM fpp_business_profiles b WHERE b.published = 1
      AND EXISTS (SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id = b.restaurant_id)
    ON CONFLICT(restaurant_id) DO NOTHING`);

  const rows = sqlRows(await executePrivateSql(`WITH latest AS (
    SELECT p.id, COALESCE(l.name, p.author_name) AS author_name, l.id AS business_id,
      CASE WHEN l.id IS NULL AND json_extract(s.preferences, '$.directoryDetails') = 1
        THEN json_extract(s.preferences, '$.visible') END AS directory_fields,
      CASE WHEN l.id IS NULL AND json_extract(s.preferences, '$.introductions') = 1 THEN 1 ELSE 0 END AS introductions,
      CASE WHEN ${visiblePhoto} AND json_extract(s.preferences, '$.photo') <> '' THEN 1 ELSE 0 END AS has_photo,
      a.profession, a.skills, a.languages,
      ROW_NUMBER() OVER (PARTITION BY l.id, CASE WHEN l.id IS NULL THEN p.user_id END ORDER BY p.published_at DESC, p.id DESC) AS position
    FROM fpp_posts p JOIN professional_profiles a ON a.user_id = p.user_id
    LEFT JOIN fpp_visitor_settings s ON s.user_id = p.user_id
    ${fppBusinessJoin}
    WHERE p.status = 'published' AND (COALESCE(p.restaurant_id, '') = '' OR l.id IS NOT NULL)
  ), entries AS (
    SELECT id, author_name, business_id, directory_fields, introductions, has_photo, profession, skills, languages
    FROM latest WHERE position = 1 AND (business_id IS NULL OR EXISTS (SELECT 1 FROM fpp_business_profiles b WHERE b.restaurant_id = latest.business_id AND b.published = 1))
    UNION ALL
    SELECT d.id, a.display_name, NULL, json_extract(s.preferences, '$.visible'),
      CASE WHEN json_extract(s.preferences, '$.introductions') = 1 THEN 1 ELSE 0 END,
      ${profilePhotoFlag}, a.profession, a.skills, a.languages
    FROM professional_profiles a JOIN fpp_visitor_settings s ON s.user_id = a.user_id
    JOIN fpp_directory_links d ON d.user_id = a.user_id
    WHERE ${directoryOptIn}
      AND NOT EXISTS (SELECT 1 FROM fpp_posts p WHERE p.user_id = a.user_id)
    UNION ALL
    SELECT d.id, l.name, l.id, NULL, 0, 0, '', '', ''
    FROM fpp_business_directory_links d
    JOIN fpp_business_profiles b ON b.restaurant_id = d.restaurant_id AND b.published = 1
    JOIN restaurant_listings l ON l.id = d.restaurant_id
    WHERE EXISTS (SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id = l.id)
      AND NOT EXISTS (SELECT 1 FROM latest WHERE latest.business_id = l.id)
  ) SELECT entries.*, b.description AS bio, b.services AS services, b.interests AS interests FROM entries
    LEFT JOIN fpp_business_profiles b ON b.restaurant_id = entries.business_id AND b.published = 1
    ORDER BY entries.author_name COLLATE NOCASE, entries.id`));

  const logos = new Map((await readRestaurantLogos()).map(logo => [logo.restaurant_id, logo.photo_url]));
  const descriptions = new Map((await readProfileDetails()).map(detail => [detail.restaurant_id, detail]));
  const travel = await communityTravelAgencies().catch(() => []);
  const people = rows.map(row => {
    const description = row.business_id ? descriptions.get(row.business_id) : undefined;
    const visible: string[] = row.directory_fields ? JSON.parse(row.directory_fields) : [];
    return {
      id: row.id ?? null,
      name: row.author_name!,
      profession: visible.includes('profession') ? (row.profession ?? '') : '',
      skills: visible.includes('skills') ? (row.skills ?? '') : '',
      languages: visible.includes('languages') ? (row.languages ?? '') : '',
      hasPhoto: !row.business_id && row.has_photo === '1',
      logoUrl: row.business_id ? logos.get(row.business_id) ?? undefined : undefined,
      introductions: row.introductions === '1',
      ...(row.business_id ? { business: true as const, services: row.services ?? '', interestIds: businessInterests.filter(i=>(JSON.parse(row.interests ?? '[]') as string[]).includes(i.id)).map(i=>i.id), bio: description?.description?.trim() || row.bio || '', bioEn: description?.description_en?.trim() || description?.description?.trim() || row.bio || '' } : {}),
    };
  });
  const agencies:FppDirectoryProfile[]=travel.map(a=>({id:a.id,name:a.agency_name??'',profession:'',skills:'',languages:'',hasPhoto:false,introductions:false,business:true,travelAgency:true,proVerified:Boolean(a.pro_at),logoUrl:a.logo_image??undefined,bio:a.description??''}));
  return [...people,...agencies].sort((a,b)=>a.name.localeCompare(b.name));
}

export async function getFppVisitorProfile(postId: string, language: 'en' | 'pt'): Promise<{
  displayName: string;
  hasPhoto: boolean;
  businessId?: string;
  logoUrl?: string;
  details: Array<{ key: string; label: string; value: string | null | undefined }>;
} | null> {
  await prepareFppCommunity();
  await prepareVisitorSettings();
  await prepareRestaurantDatabase();
  await prepareFppBusinessProfiles();

  const [post] = sqlRows(await executePrivateSql(`SELECT COALESCE(l.name, p.author_name) AS author_name, l.id AS business_id, a.profession, a.skills, a.languages, a.projects,
      b.description AS business_description, b.services AS business_services, b.interests AS business_interests,
      CASE WHEN l.id IS NULL AND json_extract(s.preferences, '$.shareDetails') = 1 THEN s.preferences ELSE NULL END AS shared_settings,
      CASE WHEN ${visiblePhoto} AND json_extract(s.preferences, '$.photo') <> '' THEN 1 ELSE 0 END AS has_photo
    FROM fpp_posts p JOIN professional_profiles a ON a.user_id = p.user_id
    LEFT JOIN fpp_visitor_settings s ON s.user_id = p.user_id
    ${fppBusinessJoin}
    LEFT JOIN fpp_business_profiles b ON b.restaurant_id = l.id AND b.published = 1
    WHERE p.id = ? AND p.status = 'published' AND (COALESCE(p.restaurant_id, '') = '' OR l.id IS NOT NULL)`, [postId]));
  await prepareBusinessDirectoryLinks();
  const [business] = sqlRows(await executePrivateSql(`SELECT l.name AS author_name, l.id AS business_id,
    b.description AS business_description, b.services AS business_services, b.interests AS business_interests,
    NULL AS shared_settings, 0 AS has_photo, '' AS profession, '' AS skills, '' AS languages, '' AS projects
    FROM fpp_business_directory_links d JOIN restaurant_listings l ON l.id = d.restaurant_id
    JOIN fpp_business_profiles b ON b.restaurant_id = l.id AND b.published = 1
    WHERE d.id = ? AND EXISTS (SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id = l.id)`, [postId]));
  const row = post ?? business ?? await getOptedInDirectoryProfile(postId);
  if (!row?.author_name) return null;
  const identity = { displayName: row.author_name, hasPhoto: row.has_photo === '1' };
  if (row.business_id) {
    const interests: string[] = JSON.parse(row.business_interests ?? '[]');
    const interestLabels = businessInterests.filter(interest => interests.includes(interest.id)).map(interest => interest[language]);
    const [restaurantDetails] = await readProfileDetails(row.business_id);
    const description = (language === 'en' ? restaurantDetails?.description_en?.trim() : undefined) || restaurantDetails?.description?.trim() || row.business_description;
    const businessDetails = [
      { key: 'description', label: language === 'pt' ? 'Sobre o restaurante' : 'About the restaurant', value: description },
      { key: 'services', label: language === 'pt' ? 'Serviços' : 'Services', value: row.business_services },
      { key: 'interests', label: language === 'pt' ? 'Interesses comerciais' : 'Business interests', value: interestLabels.join(', ') },
    ];
    const [logo] = await readRestaurantLogos(row.business_id);
    return { ...identity, hasPhoto: false, logoUrl: logo?.photo_url ?? undefined, details: businessDetails.filter(detail => detail.value), businessId: row.business_id };
  }
  const details = row.shared_settings ? fppVisitorDetails({
    displayName: row.author_name,
    profession: row.profession ?? '',
    skills: row.skills ?? '',
    languages: row.languages ?? '',
    projects: row.projects ?? '',
  }, { ...emptyVisitorSettings, ...JSON.parse(row.shared_settings) }, language) : [];
  return { ...identity, details };
}

async function getOptedInDirectoryProfile(id: string) {
  await prepareDirectoryLinks();
  const [row] = sqlRows(await executePrivateSql(`SELECT a.display_name AS author_name,
    a.profession, a.skills, a.languages, a.projects,
    CASE WHEN json_extract(s.preferences, '$.shareDetails') = 1 THEN s.preferences END AS shared_settings,
    ${profilePhotoFlag} AS has_photo
    FROM fpp_directory_links d JOIN professional_profiles a ON a.user_id = d.user_id
    JOIN fpp_visitor_settings s ON s.user_id = d.user_id
    WHERE d.id = ? AND ${directoryOptIn}`, [id]));
  return row;
}

export async function getFppProfilePosts(profileId: string) {
  await Promise.all([prepareFppCommunity(), prepareVisitorSettings(), prepareRestaurantDatabase()]);
  await prepareDirectoryLinks();
  await prepareFppBusinessProfiles();
  await prepareBusinessDirectoryLinks();
  return sqlRows(await executePrivateSql(`WITH profile AS (
    SELECT p.user_id, l.id AS business_id
    FROM fpp_posts p ${fppBusinessJoin}
    WHERE p.id = ? AND p.status = 'published' AND (COALESCE(p.restaurant_id, '') = '' OR l.id IS NOT NULL)
    UNION ALL
    SELECT d.user_id, NULL FROM fpp_directory_links d
    JOIN fpp_visitor_settings s ON s.user_id = d.user_id
    WHERE d.id = ? AND ${directoryOptIn}
    UNION ALL
    SELECT NULL, d.restaurant_id FROM fpp_business_directory_links d
    JOIN fpp_business_profiles b ON b.restaurant_id = d.restaurant_id AND b.published = 1
    WHERE d.id = ? AND EXISTS (SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id = d.restaurant_id)
  )
  SELECT p.id, COALESCE(p.post_type, p.extended_kind, p.kind_override, p.kind) AS kind, p.title, p.body
  FROM fpp_posts p ${fppBusinessJoin}
  WHERE p.status = 'published' AND EXISTS (
    SELECT 1 FROM profile a WHERE (a.business_id IS NOT NULL AND a.business_id = l.id)
      OR (a.business_id IS NULL AND l.id IS NULL AND COALESCE(p.restaurant_id, '') = '' AND a.user_id = p.user_id)
  )
  ORDER BY p.published_at DESC, p.id DESC`, [profileId, profileId, profileId])) as unknown as
    Array<Pick<FppPost, 'id' | 'kind' | 'title' | 'body'>>;
}

export async function getPublishedFppPhoto(postId: string) {
  await Promise.all([prepareFppCommunity(), prepareVisitorSettings(), prepareRestaurantDatabase()]);
  const [row] = sqlRows(await executePrivateSql(`SELECT json_extract(s.preferences, '$.photo') AS photo
    FROM fpp_posts p JOIN fpp_visitor_settings s ON s.user_id = p.user_id
    WHERE p.id = ? AND p.status = 'published' AND ${visiblePhoto}
      AND (COALESCE(p.restaurant_id, '') = '' OR EXISTS (
        SELECT 1 FROM restaurant_owners o JOIN restaurant_listings l ON l.id = o.restaurant_id
        WHERE o.clerk_user_id = p.user_id AND l.id = p.restaurant_id
      ))`, [postId]));
  if (row?.photo) return row.photo;
  await prepareDirectoryLinks();
  const [directory] = sqlRows(await executePrivateSql(`SELECT json_extract(s.preferences, '$.photo') AS photo
    FROM fpp_directory_links d JOIN fpp_visitor_settings s ON s.user_id = d.user_id
    WHERE d.id = ? AND ${directoryOptIn} AND ${visiblePhoto}`, [postId]));
  return directory?.photo ?? null;
}

export const fppReviewPageSize = 25;

export async function getFppNewProfiles(page: number) {
  await prepareFppCommunity();
  await prepareRestaurantDatabase();
  await prepareFppBusinessProfiles();
  return sqlRows(await executePrivateSql(`WITH profiles AS (
    SELECT a.user_id, a.display_name, a.profession, 'person' AS kind
    FROM professional_profiles a
    WHERE NOT EXISTS (SELECT 1 FROM fpp_posts p WHERE p.user_id = a.user_id)
    UNION ALL
    SELECT l.id, l.name, '', 'business'
    FROM fpp_business_profiles b JOIN restaurant_listings l ON l.id = b.restaurant_id
    WHERE EXISTS (SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id = l.id)
  )
  SELECT user_id, display_name, profession, kind FROM profiles
    ORDER BY display_name COLLATE NOCASE, kind, user_id
    LIMIT CAST(? AS INTEGER) OFFSET CAST(? AS INTEGER)`,
  [String(fppReviewPageSize + 1), String((page - 1) * fppReviewPageSize)])) as unknown as
    Array<{ user_id: string; display_name: string; profession: string; kind: 'person' | 'business' }>;
}

export async function getFppReview(page: number) {
  await prepareFppCommunity();
  const offset = (page - 1) * fppReviewPageSize;
  return sqlRows(await executePrivateSql(`SELECT id, COALESCE(post_type, extended_kind, kind_override, kind) AS kind, title, body, author_name, status FROM fpp_posts
    ORDER BY (status = 'pending') DESC, created_at DESC, id DESC LIMIT CAST(? AS INTEGER) OFFSET CAST(? AS INTEGER)`,
  [String(fppReviewPageSize + 1), String(offset)])) as unknown as FppPost[];
}

export async function reviewFppPost(id: string, decision: 'published' | 'declined' | 'removed') {
  const now = new Date().toISOString();
  const result = await executePrivateSql(`UPDATE fpp_posts SET status = ?, reviewed_at = ?,
    published_at = CASE WHEN ? = 'published' THEN ? ELSE published_at END WHERE id = ? AND status = ?`,
  [decision, now, decision, now, id, decision === 'removed' ? 'published' : 'pending']);
  return Number(result.affected_row_count) === 1;
}

export async function relationshipProfiles(){
 await getFppDirectory();
 const rows=sqlRows(await executePrivateSql(`SELECT p.id AS route,p.user_id AS owner,COALESCE(l.id,p.user_id) AS identity,CASE WHEN l.id IS NULL THEN 'person' ELSE 'restaurant' END AS kind FROM fpp_posts p ${fppBusinessJoin} WHERE p.status='published' AND (l.id IS NULL AND COALESCE(p.restaurant_id,'')='' OR EXISTS(SELECT 1 FROM fpp_business_profiles b WHERE b.restaurant_id=l.id AND b.published=1))
 UNION ALL SELECT d.id,d.user_id,d.user_id,'person' FROM fpp_directory_links d JOIN fpp_visitor_settings s ON s.user_id=d.user_id WHERE ${directoryOptIn}
 UNION ALL SELECT d.id,o.clerk_user_id,d.restaurant_id,'restaurant' FROM fpp_business_directory_links d JOIN restaurant_owners o ON o.restaurant_id=d.restaurant_id JOIN fpp_business_profiles b ON b.restaurant_id=d.restaurant_id AND b.published=1
 UNION ALL SELECT 'travel-'||id,owner_id,id,'travel' FROM travel_agency_submissions WHERE status='basic' AND verified_at IS NOT NULL AND community_published_at IS NOT NULL`));
 return rows;
}
