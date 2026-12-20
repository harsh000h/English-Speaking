const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/english-speaking-coach.html': ['english-speaking-coach.html', 'text/html; charset=utf-8'],
  '/mobile.css': ['mobile.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/lessons.js': ['lessons.js', 'text/javascript; charset=utf-8'],
  '/service-worker.js': ['service-worker.js', 'text/javascript; charset=utf-8'],
  '/manifest.json': ['manifest.json', 'application/manifest+json'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png']
};
function localModels(models) {
  return (Array.isArray(models) ? models : [])
    .filter(m => m && typeof m.name === 'string' && !/cloud/i.test(m.name) && !m.remote_model && !m.remote_host)
    .map(m => m.name);
}
const server = http.createServer((req, res) => {
  if (req.url === '/api/models' && req.method === 'GET') {
    fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(1800) })
      .then(r => r.ok ? r.json() : { models: [] })
      .then(j => reply(res, 200, { models: localModels(j.models) }))
      .catch(() => reply(res, 200, { models: [] }));
    return;
  }
  if (req.url === '/api/coach' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 60000) req.destroy(); });
    req.on('end', async () => {
      try {
        const input = JSON.parse(body);
        if (typeof input.answer !== 'string' || !input.answer.trim() || typeof input.model !== 'string') return reply(res, 400, { error: 'Answer and model required.' });
        const tags = await fetch('http://127.0.0.1:11434/api/tags', { signal: AbortSignal.timeout(1800) }).then(r => r.json());
        if (!localModels(tags.models).includes(input.model)) return reply(res, 400, { error: 'Local model unavailable.' });
        const level = ['Beginner', 'Intermediate', 'Advanced'].includes(input.level) ? input.level : 'Intermediate';
        const topic = ['daily', 'travel', 'interview', 'work', 'free'].includes(input.topic) ? input.topic : 'daily';
        const history = Array.isArray(input.history) ? input.history.slice(-12)
          .filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
          .map(m => ({ role: m.role, content: m.content.slice(0, 2000) })) : [];
        const result = await fetch('http://127.0.0.1:11434/api/chat', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(180000),
          body: JSON.stringify({ model: input.model, stream: false, format: 'json', messages: [
            { role: 'system', content: 'You are a gentle, polite, slightly shy English tutor. Use natural Indian English where appropriate. The learner level is ' + level + ' and the topic is ' + topic + '. Return JSON with two strings, feedback and reply. Give one brief correction if useful, without inventing errors. Reply naturally with one short follow-up question.' },
            ...history,
            { role: 'user', content: input.answer.slice(0, 2000) }
          ] })
        });
        if (!result.ok) throw Error('Model failed');
        const content = (await result.json()).message?.content;
        const resultText = JSON.parse(content);
        if (typeof resultText.feedback !== 'string' || !resultText.feedback.trim() || typeof resultText.reply !== 'string' || !resultText.reply.trim()) throw Error('Invalid reply');
        reply(res, 200, { feedback: resultText.feedback.slice(0, 2000), reply: resultText.reply.slice(0, 1000) });
      } catch { reply(res, 502, { error: 'Local AI is unavailable. Guided practice is still available.' }); }
    });
    return;
  }
  const entry = files[new URL(req.url, 'http://localhost').pathname];
  if (req.method !== 'GET' || !entry) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(path.join(__dirname, entry[0]), (error, content) => {
    if (error) { res.writeHead(500); return res.end('File unavailable'); }
    res.writeHead(200, { 'Content-Type': entry[1] });
    res.end(content);
  });
});
function reply(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(value));
}
if (require.main === module) server.listen(Number(process.env.PORT) || 3000, '127.0.0.1', () => console.log('English Speaking Studio is ready on http://localhost:' + server.address().port));
module.exports = { server, localModels };
