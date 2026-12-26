/**
 * Open Golf 3D support form → email.
 *
 * A Google Apps Script web app that receives the support form on
 * https://rosiefaulkner.github.io/svga-golf/support/ and emails it to SUPPORT_TO
 * from the Google account that deploys it. No third-party service, no database:
 * nothing is stored except a short-lived counter used to cap how many emails
 * can be sent per hour.
 *
 * This folder starts with "_", so GitHub Pages (Jekyll) does not publish it.
 * Setup steps are in README.md next to this file.
 */

var SUPPORT_TO = 'rosie.faulkner.eng@gmail.com';
var TOPICS = ['Bug', 'Course problem', 'Question', 'Feature idea', 'Feedback', 'Other'];
var MAX_PER_HOUR = 30;               // protects the daily Gmail quota from spam floods
var LIMITS = { name: 120, email: 254, course: 160, app_version: 40, device_os: 160, message: 5000 };

function doPost(e) {
  var p = (e && e.parameter) || {};
  var wantsJson = p._js === '1';
  var result;
  try {
    result = handle_(p);
  } catch (err) {
    console.error(err);
    result = { ok: false, error: 'server' };
  }
  return wantsJson ? json_(result) : page_(result);
}

// Visiting the URL in a browser just shows that the endpoint is alive.
function doGet() {
  return json_({ ok: true, service: 'svga-golf-support' });
}

function handle_(p) {
  // Honeypot: real people never fill this hidden field. Pretend it worked.
  if (p._honey) return { ok: true };

  var f = {};
  Object.keys(LIMITS).forEach(function (k) {
    f[k] = String(p[k] || '').trim().slice(0, LIMITS[k]);
  });
  f.topic = TOPICS.indexOf(p.topic) >= 0 ? p.topic : 'Other';

  if (!f.name || !f.message || f.message.length < 10) return { ok: false, error: 'invalid' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return { ok: false, error: 'invalid' };

  if (!underRateLimit_()) return { ok: false, error: 'busy' };

  var rows = [
    ['Name', f.name],
    ['Email', f.email],
    ['Topic', f.topic],
    ['Course and hole', f.course || '(not given)'],
    ['Game version', f.app_version || '(not given)'],
    ['Device / OS', f.device_os || '(not given)'],
    ['Sent', new Date().toISOString()]
  ];

  var html =
    '<div style="font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#0D1A24">' +
    '<h2 style="margin:0 0 12px;color:#1E6B3A">Open Golf 3D support: ' + esc_(f.topic) + '</h2>' +
    '<table cellpadding="8" style="border-collapse:collapse;margin-bottom:16px">' +
    rows.map(function (r) {
      return '<tr><th align="left" style="border:1px solid #C9D3DB;background:#EEF2F5">' + esc_(r[0]) +
        '</th><td style="border:1px solid #C9D3DB">' + esc_(r[1]) + '</td></tr>';
    }).join('') +
    '</table>' +
    '<div style="white-space:pre-wrap;border:1px solid #C9D3DB;border-radius:10px;padding:12px;background:#F8FAFC">' + esc_(f.message) + '</div>' +
    '<p style="color:#5B6E7C;font-size:12px">Reply to this email to answer ' + esc_(f.name) + ' directly.</p>' +
    '</div>';

  var text = rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + '\n\n' + f.message;

  MailApp.sendEmail({
    to: SUPPORT_TO,
    replyTo: f.email,
    name: 'Open Golf 3D Support Form',
    subject: 'Open Golf 3D support: ' + f.topic + ' from ' + f.name,
    body: text,
    htmlBody: html
  });
  return { ok: true };
}

function underRateLimit_() {
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    var cache = CacheService.getScriptCache();
    var key = 'sent-' + Math.floor(Date.now() / 3600000);
    var n = Number(cache.get(key) || 0);
    if (n >= MAX_PER_HOUR) return false;
    cache.put(key, String(n + 1), 3700);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Used only when JavaScript is disabled and the browser posts the form directly.
function page_(result) {
  var back = 'https://rosiefaulkner.github.io/svga-golf/';
  var body = result.ok
    ? '<h1>Message sent. Thank you!</h1><p><a href="' + back + 'thanks/" target="_top">Continue</a></p>'
    : '<h1>Sorry, that didn’t send.</h1><p>Please go back, check the form and try again.</p><p><a href="' + back + 'support/#contact" target="_top">Back to the form</a></p>';
  return HtmlService.createHtmlOutput(
    '<div style="font:16px/1.6 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 20px">' + body + '</div>'
  ).setTitle('Open Golf 3D support');
}

// Run this once from the Apps Script editor to authorize Gmail sending and test delivery.
function sendTestEmail() {
  return handle_({
    name: 'Apps Script test', email: SUPPORT_TO, topic: 'Question',
    course: 'Kettle Hollow, hole 1', app_version: '1.0.464', device_os: 'Apps Script editor',
    message: 'This is a test from sendTestEmail(). If you can read this, the Open Golf 3D support form can send email.'
  });
}
