const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const file = name => path.join(__dirname, name);

test('the app contains valid inline JavaScript', () => {
  const html = fs.readFileSync(file('english-speaking-coach.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length > 0);
  for (const script of scripts) new vm.Script(script[1]);
});

test('manifest assets exist and icons have the declared sizes', () => {
  const manifest = JSON.parse(fs.readFileSync(file('manifest.json'), 'utf8'));
  assert.ok(fs.existsSync(file(manifest.start_url)));
  for (const icon of manifest.icons) {
    const png = fs.readFileSync(file(icon.src));
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes);
  }
});

test('server and service worker parse', () => {
  for (const script of ['server.js', 'service-worker.js']) {
    const result = spawnSync(process.execPath, ['--check', file(script)], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  }
});
