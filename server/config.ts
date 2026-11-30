import { readFileSync } from 'node:fs';
// Never expose these values through status endpoints, error bodies, or logging.
try {
  for (const line of readFileSync('/etc/cikgu/env', 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) {
      let value = match[2];
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  }
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT' && (error as NodeJS.ErrnoException).code !== 'EACCES') throw new Error('Cannot load server configuration');
}
export const config = {
  host: process.env.HOST || '127.0.0.1', port: Number(process.env.PORT || 3000),
  database: process.env.DATABASE_PATH || './data/cikgu.sqlite',
  secure: process.env.COOKIE_SECURE !== 'false',
  anthropicKey: process.env.ANTHROPIC_API_KEY, openaiKey: process.env.OPENAI_API_KEY,
  model: process.env.ANTHROPIC_MODEL || 'claude-opus-5-5',
  transcriptionModel: process.env.TRANSCRIBE_MODEL || 'gpt-transcribe',
  globalLimit: Number(process.env.GLOBAL_DAILY_AI_LIMIT || 0),
};
