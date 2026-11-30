import type { DB, User } from './db.js';
export class HttpError extends Error { constructor(public statusCode: number, message: string) { super(message); } }
export function malaysiaDay(date = new Date()) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year:'numeric',month:'2-digit',day:'2-digit' }).format(date); }
export function usage(db: DB, user: User) {
  const row = db.prepare('SELECT scans,messages,refunded_scans,pending_scan_refunds FROM usage WHERE user_id=? AND day=?').get(user.id, malaysiaDay()) as {scans:number;messages:number;refunded_scans:number;pending_scan_refunds:number} | undefined;
  return { refundedScans:row?.refunded_scans||0,refundLimit:user.username==='aziz'?null:20,pendingScanRefunds:row?.pending_scan_refunds||0, scans: row?.scans || 0, messages: row?.messages || 0, scanLimit: user.username === 'aziz' ? null : 100, messageLimit: user.username === 'aziz' ? null : 300, resetsAt: '00:00 Asia/Kuala_Lumpur' };
}
export function consume(db: DB, user: User, kind: 'scans'|'messages'|'context', globalLimit = 0, paid = true) {
  return db.transaction(() => {
    const day = malaysiaDay(); const counts = usage(db, user);
    // Quotas are specific to scans and combined chat/voice messages.
    if (user.username !== 'aziz' && (kind === 'scans' && counts.scans >= 100 || kind === 'messages' && counts.messages >= 300)) throw new HttpError(429, 'Had harian dicapai / Daily limit reached. Resets at midnight Malaysia time.');
    if(paid && kind==='scans' && user.username!=='aziz'){
      if(counts.refundedScans>=20)throw new HttpError(429,'Had 20 gambar bukan peralatan atau imbasan gagal hari ini telah dicapai. Cuba lagi selepas tengah malam waktu Malaysia atau gunakan contoh tersimpan. / Today’s limit of 20 non-equipment or unsuccessful scans has been reached. Try again after midnight Malaysia time or use a saved example.');
      // Reserve possible refunds before calling AI so concurrent failures cannot exceed 20.
      if(counts.refundedScans+counts.pendingScanRefunds>=20)throw new HttpError(429,'Beberapa gambar masih sedang diperiksa. Sila tunggu sebentar dan cuba lagi. / Some photos are still being checked. Please wait a moment and try again.');
    }
    if (paid && globalLimit > 0) {
      db.prepare('INSERT OR IGNORE INTO global_usage(day) VALUES (?)').run(day);
      const updated = db.prepare('UPDATE global_usage SET calls=calls+1 WHERE day=? AND calls<?').run(day,globalLimit);
      if (!updated.changes) throw new HttpError(429,'Daily service budget reached. Saved presets remain available.');
    }
    if (kind !== 'context') {
      db.prepare('INSERT OR IGNORE INTO usage(user_id,day) VALUES (?,?)').run(user.id,day);
      db.prepare(`UPDATE usage SET ${kind}=${kind}+1${kind==='scans'&&paid?',pending_scan_refunds=pending_scan_refunds+1':''} WHERE user_id=? AND day=?`).run(user.id,day);
    }
    return day;
  }).immediate();
}

// Settle against the reservation's original Malaysia day, even across midnight.
export function completeScan(db:DB,user:User,day:string,paid=true){
  if(paid)db.prepare('UPDATE usage SET pending_scan_refunds=MAX(0,pending_scan_refunds-1) WHERE user_id=? AND day=?').run(user.id,day);
}
export function refundScan(db:DB,user:User,day:string,paid=true){
  db.prepare(`UPDATE usage SET scans=MAX(0,scans-1)${paid?',pending_scan_refunds=MAX(0,pending_scan_refunds-1),refunded_scans=refunded_scans+1':''} WHERE user_id=? AND day=?`).run(user.id,day);
}

// Only the owning server calls this at startup; CLI/database connections must not
// settle another running server's work. Interrupted scans count as failed refunds.
export function recoverPendingScans(db:DB){
  db.prepare('UPDATE usage SET scans=MAX(0,scans-pending_scan_refunds),refunded_scans=refunded_scans+pending_scan_refunds,pending_scan_refunds=0 WHERE pending_scan_refunds>0').run();
}
