import type { DB, User } from './db.js';
export class HttpError extends Error { constructor(public statusCode: number, message: string) { super(message); } }
export function malaysiaDay(date = new Date()) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year:'numeric',month:'2-digit',day:'2-digit' }).format(date); }
export function usage(db: DB, user: User) {
  const row = db.prepare('SELECT scans,messages,scan_attempts FROM usage WHERE user_id=? AND day=?').get(user.id, malaysiaDay()) as {scans:number;messages:number;scan_attempts:number} | undefined;
  return { scanAttempts:row?.scan_attempts||0,scanAttemptLimit:user.username==='aziz'?null:80, scans: row?.scans || 0, messages: row?.messages || 0, scanLimit: user.username === 'aziz' ? null : 60, messageLimit: user.username === 'aziz' ? null : 300, resetsAt: '00:00 Asia/Kuala_Lumpur' };
}
export function consume(db: DB, user: User, kind: 'scans'|'messages'|'context', globalLimit = 0, paid = true) {
  return db.transaction(() => {
    const day = malaysiaDay(); const counts = usage(db, user);
    // Quotas are specific to scans and combined chat/voice messages.
    if (user.username !== 'aziz' && (kind === 'scans' && counts.scans >= 60 || kind === 'messages' && counts.messages >= 300)) throw new HttpError(429, 'Had harian dicapai / Daily limit reached. Resets at midnight Malaysia time.');
    if (paid && kind==='scans' && user.username!=='aziz' && counts.scanAttempts>=80)throw new HttpError(429,'Had percubaan foto harian dicapai. Pratetap tersimpan masih tersedia. / Daily photo attempt limit reached. Saved presets remain available.');
    if (paid && globalLimit > 0) {
      db.prepare('INSERT OR IGNORE INTO global_usage(day) VALUES (?)').run(day);
      const updated = db.prepare('UPDATE global_usage SET calls=calls+1 WHERE day=? AND calls<?').run(day,globalLimit);
      if (!updated.changes) throw new HttpError(429,'Daily service budget reached. Saved presets remain available.');
    }
    if (kind !== 'context') {
      db.prepare('INSERT OR IGNORE INTO usage(user_id,day) VALUES (?,?)').run(user.id,day);
      db.prepare(`UPDATE usage SET ${kind}=${kind}+1${kind==='scans'&&paid?',scan_attempts=scan_attempts+1':''} WHERE user_id=? AND day=?`).run(user.id,day);
    }
    return day;
  }).immediate();
}

// Refund the reservation on its original Malaysia day, including across midnight.
export function refundScan(db:DB,user:User,day:string){
  db.prepare('UPDATE usage SET scans=MAX(0,scans-1) WHERE user_id=? AND day=?').run(user.id,day);
}
