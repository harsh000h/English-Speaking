const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { questionBank, levelQuestions, gentleFeedback, practicePhrase, guidedFollowup } = require('./app');
const { server, localModels } = require('./server');
const file = name => path.join(__dirname, name);
test('all topics have questions and level variants', () => {
  for (const topic of ['daily', 'travel', 'interview', 'work', 'free']) {
    assert.ok(questionBank[topic].length >= 3);
    assert.ok(levelQuestions.Beginner[topic]);
    assert.ok(levelQuestions.Advanced[topic]);
  }
});
test('feedback offers specific gentle corrections', () => {
  assert.match(gentleFeedback('I am agree with you'), /I agree/);
  assert.match(gentleFeedback('I go to the market yesterday.'), /I went/);
  assert.equal(practicePhrase('I go to the market yesterday.'), 'I went to the market yesterday.');
  assert.match(gentleFeedback('She go to work'), /she goes/);
  assert.match(gentleFeedback('Hello'), /detail/);
  assert.equal(practicePhrase('I am agree with you'), 'I agree with you');
});
test('manifest and offline assets exist', () => {
  const manifest = JSON.parse(fs.readFileSync(file('manifest.json'), 'utf8'));
  assert.ok(fs.existsSync(file(manifest.start_url)));
  for (const icon of manifest.icons) {
    const png = fs.readFileSync(file(icon.src));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes);
  }
  for (const name of ['mobile.css', 'app.js', 'service-worker.js', 'index.html', 'english-speaking-coach.html']) assert.ok(fs.existsSync(file(name)));
  assert.equal(manifest.start_url, './index.html');
});
test('browser and server scripts parse', () => {
  for (const name of ['app.js', 'server.js', 'service-worker.js']) new vm.Script(fs.readFileSync(file(name), 'utf8'));
});
test('guided follow-ups respond to short answers', () => {
  assert.match(guidedFollowup('Yes', 'daily'), /more/);
  assert.match(guidedFollowup('I want to visit Japan next year', 'travel'), /trip/);
});
test('only local models are listed', () => {
  assert.deepEqual(localModels([{ name: 'llama3.2:3b' }, { name: 'example:cloud' }, { name: 'remote', remote_host: 'example' }, null]), ['llama3.2:3b']);
});
test('local AI receives conversation context and returns feedback and a question', async () => {
  const realFetch = global.fetch;
  let sent;
  global.fetch = async (url, options) => {
    if (url === 'http://127.0.0.1:11434/api/tags') return new Response(JSON.stringify({ models: [{ name: 'local-model' }] }));
    if (url === 'http://127.0.0.1:11434/api/chat') {
      sent = JSON.parse(options.body);
      return new Response(JSON.stringify({ message: { content: JSON.stringify({ feedback: 'Well said.', reply: 'What happened next?' }) } }));
    }
    return realFetch(url, options);
  };
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const response = await realFetch('http://127.0.0.1:' + server.address().port + '/api/coach', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'local-model', answer: 'I went home.', topic: 'daily', level: 'Beginner', history: [{ role: 'assistant', content: 'How was your day?' }] })
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).reply, 'What happened next?');
    assert.equal(sent.messages[1].content, 'How was your day?');
    assert.equal(sent.messages.at(-1).content, 'I went home.');
  } finally {
    global.fetch = realFetch;
    await new Promise(resolve => server.close(resolve));
  }
});
