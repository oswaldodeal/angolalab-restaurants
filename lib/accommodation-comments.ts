import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { prepareAccommodations } from '@/lib/accommodations';

export async function prepareAccommodationComments() {
  await prepareAccommodations();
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
    edited_at TEXT
  )`);
  const columns=sqlRows(await executePrivateSql("PRAGMA table_info(accommodation_comments)"));
  for(const [name,definition] of [['version',"TEXT NOT NULL DEFAULT ''"],['edited_at','TEXT']]) {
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
  return sqlRows(await executePrivateSql(`SELECT c.id,c.public_name,c.body,c.created_at,c.edited_at
    FROM accommodation_comments c JOIN restaurant_commenters u ON u.user_id=c.user_id AND u.active=1
    JOIN accommodation_submissions a ON a.id=c.accommodation_id AND a.status='basic'
    WHERE c.accommodation_id=? AND c.status='approved' ORDER BY c.created_at DESC LIMIT 30`,[id]));
}
export async function accommodationCommentAccount(userId:string,id:string) {
  await prepareAccommodationComments();
  const permission=sqlRows(await executePrivateSql("SELECT public_name FROM restaurant_commenters WHERE user_id=? AND active=1",[userId]))[0];
  const owns=sqlRows(await executePrivateSql("SELECT id FROM accommodation_submissions WHERE id=? AND owner_id=?",[id,userId])).length>0;
  const own=sqlRows(await executePrivateSql("SELECT id,body,status,created_at,version,edited_at FROM accommodation_comments WHERE accommodation_id=? AND user_id=? ORDER BY created_at DESC,id DESC LIMIT 20",[id,userId]));
  return { permission, owns, own };
}
export async function staffAccommodationComments() {
  await prepareAccommodationComments();
  return sqlRows(await executePrivateSql(`SELECT c.id,c.accommodation_id,c.public_name,c.body,c.status,c.created_at,c.review_note,c.reviewed_at,c.version,c.edited_at,a.accommodation_name
    FROM accommodation_comments c JOIN accommodation_submissions a ON a.id=c.accommodation_id
    ORDER BY CASE c.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,c.created_at DESC LIMIT 200`));
}
