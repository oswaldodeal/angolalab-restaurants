import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { prepareAccommodations } from '@/lib/accommodations';
import { prepareRestaurantDatabase } from '@/lib/restaurant-data';
import { prepareTravelAgencies } from '@/lib/travel-agencies';

// Same ownership and verification records as the business profiles. Never trust submitted names.
export const accommodationCommentIdentities = `WITH comment_identities AS (
  SELECT user_id, 'personal' AS identity_key, public_name AS name FROM restaurant_commenters WHERE active=1
  UNION ALL
  SELECT DISTINCT o.clerk_user_id, 'restaurant:' || l.id, l.name
    FROM restaurant_owners o JOIN restaurant_listings l ON l.id=o.restaurant_id
    JOIN restaurant_verified_contacts v ON v.id=l.id
    JOIN restaurant_commenters u ON u.user_id=o.clerk_user_id AND u.active=1
    WHERE v.is_active=1 AND COALESCE(v.verified_at,'')<>'' AND COALESCE(v.public_address,'')<>'' AND COALESCE(v.public_phone,'')<>''
  UNION ALL
  SELECT a.owner_id, 'travel:' || a.id, a.agency_name FROM travel_agency_submissions a
    JOIN restaurant_commenters u ON u.user_id=a.owner_id AND u.active=1
    WHERE a.status='basic' AND COALESCE(a.verified_at,'')<>''
)`;
export type AccommodationCommentIdentity = { key: string; name: string };

export async function prepareAccommodationComments() {
  await prepareAccommodations();
  await prepareRestaurantDatabase();
  await prepareTravelAgencies();
  // Reuse the existing cross-account staff-authorised commenter identity.
  await executePrivateSql("CREATE TABLE IF NOT EXISTS restaurant_commenters (user_id TEXT PRIMARY KEY, public_name TEXT NOT NULL, active INTEGER NOT NULL CHECK(active IN (0,1)), review_note TEXT NOT NULL, reviewed_at TEXT NOT NULL)");
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS accommodation_comments (
    id TEXT PRIMARY KEY NOT NULL,
    accommodation_id TEXT NOT NULL REFERENCES accommodation_submissions(id),
    user_id TEXT NOT NULL,
    public_name TEXT NOT NULL,
    body TEXT NOT NULL CHECK(length(body) BETWEEN 20 AND 1000),
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','removed')),
    created_at TEXT NOT NULL,
    review_note TEXT,
    reviewed_at TEXT,
    version TEXT NOT NULL DEFAULT '',
    edited_at TEXT,
    author_identity TEXT NOT NULL DEFAULT 'personal'
  )`);
  const columns=sqlRows(await executePrivateSql("PRAGMA table_info(accommodation_comments)"));
  for(const [name,definition] of [['version',"TEXT NOT NULL DEFAULT ''"],['edited_at','TEXT'],['author_identity',"TEXT NOT NULL DEFAULT 'personal'"]]) {
    if(!columns.some(c=>c.name===name)){
      try{await executePrivateSql("ALTER TABLE accommodation_comments ADD COLUMN "+name+" "+definition);}
      catch(error){if(!sqlRows(await executePrivateSql("PRAGMA table_info(accommodation_comments)")).some(c=>c.name===name))throw error;}
    }
  }
  await executePrivateSql("CREATE INDEX IF NOT EXISTS accommodation_comments_property ON accommodation_comments(accommodation_id,status,created_at)");
  await executePrivateSql("CREATE INDEX IF NOT EXISTS accommodation_comments_author ON accommodation_comments(user_id,created_at)");
}

export async function publicAccommodationComments(id:string) {
  await prepareAccommodationComments();
  return sqlRows(await executePrivateSql(`${accommodationCommentIdentities} SELECT c.id,CASE WHEN c.author_identity='personal' THEN c.public_name ELSE i.name END AS public_name,c.body,c.created_at,c.edited_at,c.author_identity
    FROM accommodation_comments c JOIN comment_identities i ON i.user_id=c.user_id AND i.identity_key=c.author_identity
    JOIN accommodation_submissions a ON a.id=c.accommodation_id AND a.status='basic'
    WHERE c.accommodation_id=? AND c.status='approved' ORDER BY c.created_at DESC LIMIT 30`,[id]));
}
export async function accommodationCommentAccount(userId:string,id:string) {
  await prepareAccommodationComments();
  const permission=sqlRows(await executePrivateSql("SELECT public_name FROM restaurant_commenters WHERE user_id=? AND active=1",[userId]))[0];
  const owns=sqlRows(await executePrivateSql("SELECT id FROM accommodation_submissions WHERE id=? AND owner_id=?",[id,userId])).length>0;
  const own=sqlRows(await executePrivateSql("SELECT id,body,status,created_at,version,edited_at,author_identity,public_name FROM accommodation_comments WHERE accommodation_id=? AND user_id=? ORDER BY created_at DESC,id DESC LIMIT 20",[id,userId]));
  const identities=sqlRows(await executePrivateSql(`${accommodationCommentIdentities} SELECT identity_key AS key,name FROM comment_identities WHERE user_id=? ORDER BY identity_key='personal' DESC,name,identity_key`,[userId])) as unknown as AccommodationCommentIdentity[];
  return { permission, owns, own, identities };
}
export async function staffAccommodationComments() {
  await prepareAccommodationComments();
  return sqlRows(await executePrivateSql(`SELECT c.id,c.accommodation_id,c.public_name,c.body,c.status,c.created_at,c.review_note,c.reviewed_at,c.version,c.edited_at,c.author_identity,a.accommodation_name
    FROM accommodation_comments c JOIN accommodation_submissions a ON a.id=c.accommodation_id
    ORDER BY CASE c.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,c.created_at DESC LIMIT 200`));
}
