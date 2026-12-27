import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
export async function prepareConnections(){
 await executePrivateSql("CREATE TABLE IF NOT EXISTS community_connections (pair_a TEXT NOT NULL,pair_b TEXT NOT NULL,sender TEXT NOT NULL,recipient TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','accepted','declined','cancelled','removed')),updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(pair_a,pair_b),CHECK(pair_a<>pair_b))");
}
export async function connectionRows(key:string){
 await prepareConnections();
 return sqlRows(await executePrivateSql("SELECT sender,recipient,status FROM community_connections WHERE pair_a=? OR pair_b=?",[key,key]));
}
