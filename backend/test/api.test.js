// Runs the real server with made-up settings, a pretend database and pretend
// email. Nothing leaves this computer. Run with: npm test
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

// Set before server.js is loaded. Settings that already exist win over .env,
// so the real database and mail account are never used.
Object.assign(process.env, {
  NODE_ENV: 'production',
  PORT: '0',
  MONGO_URL: 'mongodb://127.0.0.1:1/none',
  JWT_SECRET: 'made-up-secret-for-tests',
  ADMIN_EMAIL: 'team@example.test',
  ADMIN_PASSWORD: 'made-up-password-1',
  SMTP_HOST: '127.0.0.1',
  SMTP_PORT: '1',
  SMTP_USER: 'none',
  SMTP_PASS: 'none',
  FROM_EMAIL: 'Triksha <noreply@example.test>',
  REPLY_TO_EMAIL: 'team@example.test',
  TEAM_INBOX_EMAIL: '',
  PUBLIC_API_URL: 'http://127.0.0.1',
});

const http = require('node:http');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');

mongoose.set('autoIndex', false);
mongoose.set('autoCreate', false);
mongoose.connect = async () => {};
let mails = [];
nodemailer.createTransport = () => ({ sendMail: async (mail) => void mails.push(mail) });

const Newsletter = require('../models/Newsletter');
const Contact = require('../models/Contact');
const Visit = require('../models/Visit');
require('../models/AdminSession');

let people = [];
let messages = [];
let visits = [];
let version = 0;
Newsletter.findOne = async ({ email }) => people.find((p) => p.email === email) || null;
Newsletter.create = async (data) => {
  const doc = new Newsletter(data);
  await doc.validate();
  people.push(doc.toObject());
};
Newsletter.deleteOne = async ({ unsubscribeToken }) => {
  people = people.filter((p) => p.unsubscribeToken !== unsubscribeToken);
};
Newsletter.find = () => ({ sort: () => ({ lean: async () => people }) });
Contact.create = async (data) => void messages.push(data);
Visit.create = async (data) => void visits.push(data);
const AdminSession = mongoose.model('AdminSession');
AdminSession.findOne = () => ({ lean: async () => ({ version }) });
AdminSession.updateOne = async () => void version++;

let server;
let base;
let lastIp = 0;
const newIp = () => `10.0.${lastIp >> 8}.${lastIp++ & 255}`;

before(async () => {
  const listen = http.Server.prototype.listen;
  http.Server.prototype.listen = function (...args) {
    server = this;
    return listen.apply(this, args);
  };
  require('../server');
  http.Server.prototype.listen = listen;
  if (!server.listening) await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.closeAllConnections();
  server.close();
});
beforeEach(() => {
  people = [];
  messages = [];
  visits = [];
  mails = [];
});

const post = (path, body, headers = {}) =>
  fetch(base + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': newIp(), ...headers },
    body: JSON.stringify(body),
  });
const SUBSCRIBE = '/api/newsletter/newsletter/subscribe';

test('joining saves the address once and sends one email', async () => {
  for (const email of ['Someone@Example.com', 'someone@example.com']) {
    const res = await post(SUBSCRIBE, { email, joiningFor: 'family' });
    assert.equal(res.status, 200);
    assert.equal((await res.json()).success, true);
  }
  assert.deepEqual(people.map((p) => [p.email, p.joiningFor]), [['someone@example.com', 'family']]);
  assert.deepEqual(mails.map((m) => m.to), ['someone@example.com']);
});

test('addresses that a mail program would read as somebody else are refused', async () => {
  const tricks = [
    'a<victim@x.com>', '"c"<victim@x.com>', 'a,victim@x.com', 'victim@x.com,1.a',
    'victim@x.com;2.a', '(1)victim@x.com', 'group:victim@x.com;.a', { $gt: '' }, ['victim@x.com'], '',
  ];
  for (const email of tricks) {
    assert.equal((await post(SUBSCRIBE, { email })).status, 400, JSON.stringify(email));
    assert.equal((await post('/api/contact', { name: 'A', email, message: 'Hi' })).status, 400, JSON.stringify(email));
  }
  assert.equal(people.length + messages.length + mails.length, 0);
});

test('form-filling robots are thanked, and nothing is kept', async () => {
  assert.equal((await post(SUBSCRIBE, { email: 'bot@x.com', website: 'spam' })).status, 200);
  assert.equal((await post('/api/contact', { name: 'A', email: 'bot@x.com', message: 'Hi', website: 'spam' })).status, 201);
  assert.equal(people.length + messages.length + mails.length, 0);
});

test('many people on one network can join, but not without end', async () => {
  const ip = newIp();
  const codes = [];
  for (let i = 0; i < 42; i++) {
    codes.push((await post(SUBSCRIBE, { email: `p${i}@x.com` }, { 'x-forwarded-for': `${ip}:${50000 + i}` })).status);
  }
  assert.equal(codes.filter((c) => c === 200).length, 40);
  assert.equal(codes.filter((c) => c === 429).length, 2);
});

test('the one-click unsubscribe of mail apps works', async () => {
  await post(SUBSCRIBE, { email: 'leaving@x.com' });
  const res = await fetch(`${base}/api/newsletter/unsubscribe?t=${people[0].unsubscribeToken}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'List-Unsubscribe=One-Click',
  });
  assert.equal(res.status, 200);
  assert.equal(people.length, 0);
});

test('only our own website may use the API from a browser', async () => {
  const preflight = (origin) =>
    fetch(base + SUBSCRIBE, {
      method: 'OPTIONS',
      headers: { origin, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' },
    });
  for (const origin of ['https://evil.test', 'https://trikshahealth.com.evil.test', 'http://localhost:5173', 'null']) {
    const res = await preflight(origin);
    assert.equal(res.status, 403, origin);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    assert.equal((await post(SUBSCRIBE, { email: 'cross@x.com' }, { origin })).status, 403);
  }
  assert.equal(people.length, 0);
  const own = 'https://trikshahealth.com';
  const res = await preflight(own);
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('access-control-allow-origin'), own);
  const joined = await post(SUBSCRIBE, { email: 'own@x.com' }, { origin: own });
  assert.equal(joined.status, 200);
  assert.equal(joined.headers.get('access-control-allow-origin'), own);
});

test('one visitor on several connections counts once', async () => {
  const ip = newIp();
  for (const port of [50001, 50002, 50003]) {
    const res = await post('/api/visit', { path: '/' }, { 'user-agent': 'Mozilla/5.0 Chrome/140', 'x-forwarded-for': `${ip}:${port}` });
    assert.equal(res.status, 204);
  }
  await new Promise((resolve) => setTimeout(resolve, 50)); // saved just after the answer
  assert.equal(visits.length, 3);
  assert.equal(new Set(visits.map((v) => v.visitor)).size, 1);
});

test('team pages need a sign-in, and signing out ends it', async () => {
  for (const page of ['waitlist', 'waitlist.csv', 'contacts', 'analytics', 'profile']) {
    assert.equal((await fetch(`${base}/api/admin/${page}`)).status, 401, page);
  }
  const res = await post('/api/admin/login', { email: 'team@example.test', password: 'made-up-password-1' });
  assert.equal(res.status, 200);
  const headers = { authorization: `Bearer ${(await res.json()).token}` };
  assert.equal((await fetch(`${base}/api/admin/waitlist`, { headers })).status, 200);
  assert.equal((await fetch(`${base}/api/admin/logout`, { method: 'POST', headers })).status, 200);
  assert.equal((await fetch(`${base}/api/admin/waitlist`, { headers })).status, 401);
});

// Last on purpose: it uses up the overall allowance.
test('password guessing is stopped per address, and overall', async () => {
  const guess = (ip) => post('/api/admin/login', { email: 'team@example.test', password: 'wrong' }, { 'x-forwarded-for': ip });
  const ip = newIp();
  const codes = [];
  for (let i = 0; i < 11; i++) codes.push((await guess(`${ip}:${40000 + i}`)).status);
  assert.deepEqual([codes[9], codes[10]], [401, 429]);
  let allowed = 0;
  while (allowed < 200 && (await guess(newIp())).status === 401) allowed++;
  assert.equal(allowed, 90);
});
