import bcrypt from 'bcryptjs';
import { openDatabase } from '../server/db.js';
// Passwords are read from hidden terminal input or stdin, never argv or logs.
const username=process.argv[2];
if(username!=='demo' && username!=='aziz') { console.error('Usage: npm run accounts -- demo|aziz [--reset] (password from stdin)');process.exit(1); }
async function passwordInput() {
  if (!process.stdin.isTTY) { let value=''; for await(const chunk of process.stdin) value+=chunk;return value.trimEnd(); }
  process.stderr.write('Password (hidden, at least 12 characters): ');
  process.stdin.setRawMode(true);process.stdin.resume();process.stdin.setEncoding('utf8');
  return new Promise<string>((resolve,reject)=>{let value=''; const onData=(chunk:string)=>{for(const c of chunk){if(c==='\u0003'){cleanup();reject(new Error('Cancelled'));return;}if(c==='\r'||c==='\n'){cleanup();resolve(value);return;}if(c==='\u007f')value=value.slice(0,-1);else value+=c;}};const cleanup=()=>{process.stdin.setRawMode(false);process.stdin.pause();process.stdin.off('data',onData);process.stderr.write('\n');};process.stdin.on('data',onData);});
}
try {
  const password=await passwordInput(); if(password.length<12||password.length>200) throw new Error('Password must be 12–200 characters');
  const db=openDatabase();const hash=await bcrypt.hash(password,12);
  const exists=db.prepare('SELECT id FROM users WHERE username=?').get(username);
  if(exists&&!process.argv.includes('--reset'))throw new Error('Account exists; use --reset to rotate its password');
  db.transaction(()=>{db.prepare('INSERT INTO users(username,password_hash) VALUES (?,?) ON CONFLICT(username) DO UPDATE SET password_hash=excluded.password_hash').run(username,hash);if(exists)db.prepare('DELETE FROM sessions WHERE user_id=(SELECT id FROM users WHERE username=?)').run(username);})();
  db.close();console.log(`Account ${username} ${exists?'updated':'created'}. ${username==='aziz'?'Unlimited.':'100 scans and 300 chat/voice messages per Malaysia day.'}`);
} catch(error) { console.error((error as Error).message);process.exitCode=1; }
