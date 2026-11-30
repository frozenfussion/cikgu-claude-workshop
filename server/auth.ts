import { randomBytes, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { DB, User } from './db.js';
import { HttpError, usage } from './limits.js';
import { config } from './config.js';
const digest = (s:string) => createHash('sha256').update(s).digest('hex');
const dummy = bcrypt.hashSync('invalid-credentials-placeholder',12);
export function requireUser(db: DB, request: FastifyRequest): User {
  const token = request.cookies.session;
  if (!token) throw new HttpError(401, 'Sila masuk / Please sign in');
  const user = db.prepare('SELECT u.id,u.username,u.language FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?').get(digest(token),Date.now()) as User | undefined;
  if (!user) throw new HttpError(401,'Sesi tamat / Session expired');
  return user;
}
export function authRoutes(app: FastifyInstance, db: DB) {
  app.post('/api/login', { config:{rateLimit:{max:10,timeWindow:'1 minute'}} },async (req, reply) => {
    const body = z.object({ username:z.enum(['demo','aziz']), password:z.string().min(1).max(200) }).safeParse(req.body);
    if (!body.success) throw new HttpError(401,'Nama pengguna atau kata laluan salah / Invalid username or password');
    const row = db.prepare('SELECT * FROM users WHERE username=?').get(body.data.username) as (User & {password_hash:string}) | undefined;
    const valid = await bcrypt.compare(body.data.password,row?.password_hash || dummy);
    if (!row || !valid) throw new HttpError(401,'Nama pengguna atau kata laluan salah / Invalid username or password');
    if(req.cookies.session) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(digest(req.cookies.session));
    db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
    const token=randomBytes(32).toString('hex');
    db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(digest(token),row.id,Date.now()+7*86400000);
    reply.setCookie('session',token,{httpOnly:true,secure:config.secure,sameSite:'strict',path:'/',maxAge:7*86400});
    return {user:{username:row.username,language:row.language},usage:usage(db,row)};
  });
  app.post('/api/logout',async(req,reply)=>{
    if(req.cookies.session) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(digest(req.cookies.session));
    reply.clearCookie('session',{path:'/',secure:config.secure,sameSite:'strict',httpOnly:true});return {ok:true};
  });
  app.get('/api/me',async(req)=>{const user=requireUser(db,req);return {user,usage:usage(db,user)};});
  app.post('/api/language',async(req)=>{const user=requireUser(db,req);const {language}=z.object({language:z.enum(['bm','en'])}).parse(req.body);db.prepare('UPDATE users SET language=? WHERE id=?').run(language,user.id);return {ok:true};});
}
