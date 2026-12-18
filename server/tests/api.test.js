const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../app');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'campus-complaints-'));
const dbPath = path.join(tempDir, 'test.db');
const app = createApp({ dbPath, sessionSecret: 'test-secret' });
const server = app.listen(0);
const serverReady = new Promise((resolve) => server.once('listening', resolve));
const db = app.locals.db;

async function request(route, options = {}, cookie) {
  await serverReady;
  const headers = { 'content-type': 'application/json', ...(options.headers || {}) };
  if (cookie) headers.cookie = cookie;
  const response = await fetch(`http://localhost:${server.address().port}${route}`, { ...options, headers });
  const body = await response.json();
  return { response, body, cookie: response.headers.get('set-cookie')?.split(';')[0] || cookie };
}

async function login(email, password) {
  const result = await request('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ email, password })
  });
  return result;
}

test('TC-01 valid student login succeeds', async () => {
  const { response, body, cookie } = await login('student1@cui.edu.pk', 'Student@123');
  assert.equal(response.status, 200);
  assert.equal(body.user.role, 'student');
  assert.ok(cookie);
});

test('TC-02 student submits a valid complaint saved as Pending', async () => {
  const signedIn = await login('student1@cui.edu.pk', 'Student@123');
  const { response, body } = await request('/api/complaints', {
    method: 'POST',
    body: JSON.stringify({
      categoryId: 1, title: 'Test projector', description: 'Projector is offline.',
      location: 'Block A, Room 1', priority: 'High'
    })
  }, signedIn.cookie);
  assert.equal(response.status, 201);
  assert.equal(body.complaint.status, 'Pending');
  assert.equal(body.complaint.title, 'Test projector');
});

test('TC-03 admin status update creates a status_history row', async () => {
  const admin = await login('admin@cui.edu.pk', 'Admin@123');
  const complaint = db.prepare("SELECT id, status FROM complaints WHERE title = 'Test projector'").get();
  const { response, body } = await request(`/api/admin/complaints/${complaint.id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'Resolved', remark: 'Fixed during test.' })
  }, admin.cookie);
  assert.equal(response.status, 200);
  assert.equal(body.complaint.status, 'Resolved');
  const history = db.prepare('SELECT old_status, new_status, remark FROM status_history WHERE complaint_id = ? ORDER BY id DESC LIMIT 1')
    .get(complaint.id);
  assert.deepEqual(history, { old_status: 'Pending', new_status: 'Resolved', remark: 'Fixed during test.' });
});

test('TC-04 wrong password is rejected', async () => {
  const { response, body } = await login('student1@cui.edu.pk', 'wrong-password');
  assert.equal(response.status, 401);
  assert.match(body.error, /incorrect/i);
});

test('TC-05 student is forbidden from an admin endpoint', async () => {
  const student = await login('student1@cui.edu.pk', 'Student@123');
  const { response } = await request('/api/admin/summary', {}, student.cookie);
  assert.equal(response.status, 403);
});

test('TC-06 empty complaint title and description are rejected', async () => {
  const student = await login('student1@cui.edu.pk', 'Student@123');
  const { response, body } = await request('/api/complaints', {
    method: 'POST',
    body: JSON.stringify({ categoryId: 1, title: ' ', description: '', location: 'Room 1' })
  }, student.cookie);
  assert.equal(response.status, 400);
  assert.match(body.error, /required/i);
});

test.after(() => {
  db.close();
  server.close();
  fs.rmSync(tempDir, { recursive: true, force: true });
});
