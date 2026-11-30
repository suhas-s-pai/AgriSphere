import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

import app from '../src/app.js';
import marketplaceStore from '../src/db/marketplaceStore.js';
import { setTransporterForTesting } from '../src/services/emailService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(__dirname, '../data/marketplace_store.json');

/**
 * Lightweight real TCP SMTP server for testing genuine Nodemailer SMTP protocol delivery,
 * recipient rejection, and SMTP failure handling without external network access.
 */
function createLocalSmtpServer({ rejectRcpt = false, rejectAuthOrMail = false } = {}) {
  const messages = [];
  const server = net.createServer((socket) => {
    let buffer = '';
    let inDataMode = false;
    let current = { mailFrom: '', rcptTo: [], rawData: '' };

    const send = (line) => socket.write(`${line}\r\n`);
    send('220 localhost ESMTP AgriSphere Test SMTP');

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');

      while (true) {
        if (inDataMode) {
          const endIdx = buffer.indexOf('\r\n.\r\n');
          if (endIdx === -1) break;
          current.rawData = buffer.slice(0, endIdx);
          buffer = buffer.slice(endIdx + 5);
          inDataMode = false;
          messages.push({ ...current });
          current = { mailFrom: '', rcptTo: [], rawData: '' };
          send('250 2.0.0 Ok: queued');
        } else {
          const lineEnd = buffer.indexOf('\r\n');
          if (lineEnd === -1) break;
          const line = buffer.slice(0, lineEnd);
          buffer = buffer.slice(lineEnd + 2);
          const upper = line.toUpperCase();

          if (upper.startsWith('EHLO') || upper.startsWith('HELO')) {
            send('250-localhost');
            send('250 SIZE 10485760');
          } else if (upper.startsWith('MAIL FROM:')) {
            if (rejectAuthOrMail) {
              send('535 5.7.8 Authentication credentials invalid');
            } else {
              current.mailFrom = line.slice(10).trim();
              send('250 2.1.0 Ok');
            }
          } else if (upper.startsWith('RCPT TO:')) {
            if (rejectRcpt) {
              send('550 5.1.1 Recipient address rejected');
            } else {
              current.rcptTo.push(line.slice(8).trim());
              send('250 2.1.5 Ok');
            }
          } else if (upper === 'DATA') {
            send('354 End data with <CR><LF>.<CR><LF>');
            inDataMode = true;
          } else if (upper === 'RSET') {
            current = { mailFrom: '', rcptTo: [], rawData: '' };
            send('250 2.0.0 Ok');
          } else if (upper === 'QUIT') {
            send('221 2.0.0 Bye');
            socket.end();
          } else {
            send('250 Ok');
          }
        }
      }
    });
  });

  return {
    messages,
    start: () =>
      new Promise((resolve) => {
        server.listen(0, '127.0.0.1', () => {
          resolve(server.address().port);
        });
      }),
    stop: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
      }),
  };
}

describe('AgriSphere Support & Password Recovery Integration Tests', () => {
  let httpServer;
  let baseUrl;
  let storeBackupRaw = null;
  let storeExisted = false;
  let originalEnv = {};

  before(async () => {
    storeExisted = fs.existsSync(STORE_PATH);
    if (storeExisted) {
      storeBackupRaw = fs.readFileSync(STORE_PATH, 'utf8');
    }

    originalEnv = {
      GMAIL_USER: process.env.GMAIL_USER,
      GMAIL_APP_PASSWORD: process.env.GMAIL_APP_PASSWORD,
      SUPPORT_EMAIL: process.env.SUPPORT_EMAIL,
      CLIENT_URL: process.env.CLIENT_URL,
      ALLOW_LEGACY_PASSWORD_AUTH: process.env.ALLOW_LEGACY_PASSWORD_AUTH,
    };

    await new Promise((resolve) => {
      httpServer = app.listen(0, '127.0.0.1', () => {
        const { port } = httpServer.address();
        baseUrl = `http://127.0.0.1:${port}/api/v1`;
        resolve();
      });
    });
  });

  after(async () => {
    setTransporterForTesting(null);

    for (const [k, v] of Object.entries(originalEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }

    if (storeExisted && storeBackupRaw !== null) {
      fs.writeFileSync(STORE_PATH, storeBackupRaw, 'utf8');
      marketplaceStore.data = JSON.parse(storeBackupRaw);
    }

    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
  });

  beforeEach(() => {
    process.env.GMAIL_USER = 'agrisphere.test@gmail.com';
    process.env.GMAIL_APP_PASSWORD = 'abcd efgh ijkl mnop';
    process.env.SUPPORT_EMAIL = 'helpdesk@agrisphere.in';
    process.env.CLIENT_URL = 'http://localhost:5173';
    process.env.ALLOW_LEGACY_PASSWORD_AUTH = 'true';
    setTransporterForTesting(null);
  });

  it('rejects support ticket validation errors (missing fields, invalid email, invalid category, short description)', async () => {
    const resInvalidEmail = await fetch(`${baseUrl}/support/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Basavaraj Patil',
        email: 'not-an-email',
        category: 'Technical Support',
        subject: 'GPS issue on farm map',
        description: 'GPS location pin is not updating properly on my phone.',
      }),
    });
    assert.equal(resInvalidEmail.status, 400);
    const bodyInvalidEmail = await resInvalidEmail.json();
    assert.equal(bodyInvalidEmail.status, 'error');
    assert.ok(bodyInvalidEmail.errors?.email);

    const resInvalidCategory = await fetch(`${baseUrl}/support/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Basavaraj Patil',
        email: 'patil@farm.karnataka.in',
        category: 'Unknown Category',
        subject: 'Help needed',
        description: 'This description has enough length to pass length check.',
      }),
    });
    assert.equal(resInvalidCategory.status, 400);
    const bodyInvalidCat = await resInvalidCategory.json();
    assert.ok(bodyInvalidCat.errors?.category);

    const resShortDesc = await fetch(`${baseUrl}/support/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Basavaraj Patil',
        email: 'patil@farm.karnataka.in',
        category: 'Report a Bug',
        subject: 'Bug report',
        description: 'Too short',
      }),
    });
    assert.equal(resShortDesc.status, 400);
    const bodyShortDesc = await resShortDesc.json();
    assert.ok(bodyShortDesc.errors?.description);
  });

  it('rejects non-image support attachments with 400', async () => {
    const form = new FormData();
    form.append('name', 'Basavaraj Patil');
    form.append('email', 'patil@farm.karnataka.in');
    form.append('category', 'Report a Bug');
    form.append('subject', 'Invalid file upload test');
    form.append('description', 'Testing that non-image attachments are rejected properly.');
    form.append(
      'attachment',
      new Blob(['hello world'], { type: 'text/plain' }),
      'notes.txt'
    );

    const res = await fetch(`${baseUrl}/support/tickets`, {
      method: 'POST',
      body: form,
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.status, 'error');
    assert.match(body.message, /PNG, JPG, WEBP, or GIF/i);
  });

  it('submits support ticket with image attachment and delivers both team & farmer emails via SMTP', async () => {
    const smtp = createLocalSmtpServer();
    const smtpPort = await smtp.start();

    try {
      setTransporterForTesting(() =>
        nodemailer.createTransport({
          host: '127.0.0.1',
          port: smtpPort,
          secure: false,
          tls: { rejectUnauthorized: false },
        })
      );

      const form = new FormData();
      form.append('name', 'Basavaraj Patil');
      form.append('email', 'patil@farm.karnataka.in');
      form.append('category', 'Crop and Disease Assistance');
      form.append('subject', 'Leaf curl symptoms on chilli crop');
      form.append(
        'description',
        'Upper leaves on 3-week-old chilli plants are curling upwards in Bailhongal.'
      );
      form.append('location', 'Belagavi, Karnataka');
      form.append(
        'attachment',
        new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], {
          type: 'image/png',
        }),
        'chilli-leaf.png'
      );

      const res = await fetch(`${baseUrl}/support/tickets`, {
        method: 'POST',
        body: form,
      });

      assert.equal(res.status, 201);
      const body = await res.json();
      assert.equal(body.status, 'success');
      assert.match(body.data.ticketId, /^SUP-\d{8}-[A-F0-9]{6}$/);
      assert.equal(body.data.attachmentIncluded, true);

      // Verify both emails arrived over SMTP
      assert.equal(smtp.messages.length, 2);
      const [teamMail, farmerMail] = smtp.messages;
      assert.ok(teamMail.rcptTo.some((r) => r.includes('helpdesk@agrisphere.in')));
      assert.ok(teamMail.rawData.includes(body.data.ticketId));
      assert.ok(teamMail.rawData.includes('chilli-leaf.png'));

      assert.ok(farmerMail.rcptTo.some((r) => r.includes('patil@farm.karnataka.in')));
      assert.ok(farmerMail.rawData.includes(body.data.ticketId));
      assert.ok(farmerMail.rawData.includes('1800-180-1551'));
    } finally {
      await smtp.stop();
    }
  });

  it('handles missing SMTP config and SMTP delivery failures without faking success', async () => {
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;

    const resUnconfigured = await fetch(`${baseUrl}/support/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Basavaraj Patil',
        email: 'patil@farm.karnataka.in',
        category: 'Technical Support',
        subject: 'Cannot load market page',
        description: 'Market page fails to load rates on slow mobile connection.',
      }),
    });
    assert.equal(resUnconfigured.status, 503);
    const bodyUnconfigured = await resUnconfigured.json();
    assert.equal(bodyUnconfigured.status, 'error');
    assert.equal(bodyUnconfigured.code, 'EMAIL_CONFIG_MISSING');

    // Now configure env, but simulate SMTP rejecting recipient / failing
    process.env.GMAIL_USER = 'agrisphere.test@gmail.com';
    process.env.GMAIL_APP_PASSWORD = 'abcd efgh ijkl mnop';

    const failingSmtp = createLocalSmtpServer({ rejectRcpt: true });
    const smtpPort = await failingSmtp.start();

    try {
      setTransporterForTesting(() =>
        nodemailer.createTransport({
          host: '127.0.0.1',
          port: smtpPort,
          secure: false,
          tls: { rejectUnauthorized: false },
        })
      );

      const resSmtpFail = await fetch(`${baseUrl}/support/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Basavaraj Patil',
          email: 'patil@farm.karnataka.in',
          category: 'Market Price Assistance',
          subject: 'Need Belagavi onion prices',
          description: 'Looking for today modal price for Bellary red onion in Belagavi.',
        }),
      });

      assert.equal(resSmtpFail.status, 502);
      const bodyFail = await resSmtpFail.json();
      assert.equal(bodyFail.status, 'error');
      assert.equal(bodyFail.code, 'SMTP_DELIVERY_FAILED');
      assert.equal(bodyFail.data, undefined);
    } finally {
      await failingSmtp.stop();
    }
  });

  it('handles forgot-password without revealing registration, sends single-use reset link, and enforces expiration and single-use', async () => {
    const smtp = createLocalSmtpServer();
    const smtpPort = await smtp.start();

    try {
      setTransporterForTesting(() =>
        nodemailer.createTransport({
          host: '127.0.0.1',
          port: smtpPort,
          secure: false,
          tls: { rejectUnauthorized: false },
        })
      );

      // 1. Invalid email rejected
      const resInvalid = await fetch(`${baseUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'bad-email' }),
      });
      assert.equal(resInvalid.status, 400);

      // 2. Unregistered email returns generic 200 without sending email or leaking userExists
      const resUnknown = await fetch(`${baseUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'notregistered@example.com' }),
      });
      assert.equal(resUnknown.status, 200);
      const bodyUnknown = await resUnknown.json();
      assert.equal(bodyUnknown.status, 'success');
      assert.equal(bodyUnknown.data, undefined);
      assert.equal(smtp.messages.length, 0);

      // 3. Registered farmer email sends reset link and stores ONLY hashed token
      const resKnown = await fetch(`${baseUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'patil@farm.karnataka.in' }),
      });
      assert.equal(resKnown.status, 200);
      const bodyKnown = await resKnown.json();
      assert.equal(bodyKnown.message, bodyUnknown.message);
      assert.equal(bodyKnown.data, undefined);
      assert.equal(smtp.messages.length, 1);

      const sentEmail = smtp.messages[0].rawData;
      // Decode quoted-printable soft line breaks and =3D before extracting token
      const decodedRaw = sentEmail.replace(/=\r?\n/g, '').replace(/=3D/g, '=');
      const tokenMatch = decodedRaw.match(/reset-password\?token=([a-f0-9]{64})/i);
      assert.ok(tokenMatch, 'Reset email should contain a 64-char hex reset token link');
      const rawToken = tokenMatch[1];

      // Ensure raw token is NOT stored in marketplaceStore; only SHA-256 hash is stored
      const serializedStore = JSON.stringify(marketplaceStore.data.password_reset_tokens);
      assert.equal(serializedStore.includes(rawToken), false);
      const expectedHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const storedRecord = marketplaceStore.findPasswordResetTokenByHash(expectedHash);
      assert.ok(storedRecord);
      assert.equal(storedRecord.used_at, null);

      // 4. Validate token endpoint returns 200 for valid token
      const resValidate = await fetch(`${baseUrl}/auth/validate-reset-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: rawToken }),
      });
      assert.equal(resValidate.status, 200);
      const bodyValidate = await resValidate.json();
      assert.equal(bodyValidate.data.valid, true);

      // 5. Reset password succeeds
      const newPassword = 'NewFarmerPass!2026';
      const resReset = await fetch(`${baseUrl}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: rawToken,
          password: newPassword,
          confirmPassword: newPassword,
        }),
      });
      assert.equal(resReset.status, 200);

      // 6. Login works with new password
      const resLoginNew = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: 'patil@farm.karnataka.in',
          password: newPassword,
        }),
      });
      assert.equal(resLoginNew.status, 200);

      // 7. Reusing already-used token is rejected
      const resReuseValidate = await fetch(`${baseUrl}/auth/validate-reset-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: rawToken }),
      });
      assert.equal(resReuseValidate.status, 400);
      const bodyReuse = await resReuseValidate.json();
      assert.equal(bodyReuse.code, 'TOKEN_ALREADY_USED');

      const resReuseReset = await fetch(`${baseUrl}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: rawToken,
          password: 'AnotherPassword123',
          confirmPassword: 'AnotherPassword123',
        }),
      });
      assert.equal(resReuseReset.status, 400);
      const bodyReuseReset = await resReuseReset.json();
      assert.equal(bodyReuseReset.code, 'TOKEN_ALREADY_USED');

      // 8. Expired token is rejected
      const patilUser = marketplaceStore.findUserByEmailOrPhone('patil@farm.karnataka.in');
      assert.ok(patilUser);
      const expiredRawToken = crypto.randomBytes(32).toString('hex');
      const expiredHash = crypto.createHash('sha256').update(expiredRawToken).digest('hex');
      marketplaceStore.createPasswordResetToken({
        userId: patilUser.id,
        tokenHash: expiredHash,
        expiresAt: new Date(Date.now() - 60_000).toISOString(),
      });

      const resExpired = await fetch(`${baseUrl}/auth/validate-reset-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: expiredRawToken }),
      });
      assert.equal(resExpired.status, 400);
      const bodyExpired = await resExpired.json();
      assert.equal(bodyExpired.code, 'TOKEN_EXPIRED');

      const resExpiredReset = await fetch(`${baseUrl}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: expiredRawToken,
          password: 'ExpiredAttemptPassword',
          confirmPassword: 'ExpiredAttemptPassword',
        }),
      });
      assert.equal(resExpiredReset.status, 400);
      const bodyExpiredReset = await resExpiredReset.json();
      assert.equal(bodyExpiredReset.code, 'TOKEN_EXPIRED');
    } finally {
      await smtp.stop();
    }
  });

  it('returns all 6 support categories and fails cleanly when forgot-password SMTP delivery fails', async () => {
    const resCats = await fetch(`${baseUrl}/support/categories`);
    assert.equal(resCats.status, 200);
    const catsBody = await resCats.json();
    assert.deepEqual(catsBody.data.categories, [
      'Technical Support',
      'Crop and Disease Assistance',
      'Market Price Assistance',
      'Account and Login Problems',
      'Government Scheme Assistance',
      'Report a Bug',
    ]);

    const failingSmtp = createLocalSmtpServer({ rejectAuthOrMail: true });
    const smtpPort = await failingSmtp.start();
    try {
      setTransporterForTesting(() =>
        nodemailer.createTransport({
          host: '127.0.0.1',
          port: smtpPort,
          secure: false,
          tls: { rejectUnauthorized: false },
        })
      );

      const resFail = await fetch(`${baseUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'patil@farm.karnataka.in' }),
      });
      assert.equal(resFail.status, 502);
      const failBody = await resFail.json();
      assert.equal(failBody.status, 'error');
      assert.equal(failBody.code, 'SMTP_DELIVERY_FAILED');

      // Ensure no unused token was left active after failed delivery
      const patilUser = marketplaceStore.findUserByEmailOrPhone('patil@farm.karnataka.in');
      const activeTokens = marketplaceStore.data.password_reset_tokens.filter(
        (t) => t.user_id === patilUser.id && !t.used_at
      );
      assert.equal(activeTokens.length, 0);
    } finally {
      await failingSmtp.stop();
    }
  });
});
