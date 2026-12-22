const QUOTE_SENDER = 'noreply@formspree.io';
const QUOTE_SUBJECTS = ['New CleanFlow Quote Request', 'New Seamless Gutter Estimate Request', 'New Dryer Vent Cleaning Request'];
const QUOTE_QUERY = 'from:' + QUOTE_SENDER + ' {' +
  QUOTE_SUBJECTS.map(subject => 'subject:"' + subject + '"').join(' ') + '}';
const ALERT_TEXT = 'CleanFlow: New website quote request. Check the CleanFlow inbox for details.';
const OVERLAP_MS = 24 * 60 * 60 * 1000;
const RECEIPT_PREFIX = 'quote.receipt.';

// Safe to run before entering Twilio settings. Read only message metadata.
function previewQuoteAlerts() {
  const page = Gmail.Users.Messages.list('me', { q: QUOTE_QUERY, maxResults: 10 });
  let matches = 0;
  for (const item of page.messages || []) {
    if (readQuote_(item.id)) matches++;
  }
  console.log('Matching quote emails in the sample: ' + matches + '. No texts sent.');
  console.log('Trial: Twilio internal-alerts template. Paid SMS: ' + ALERT_TEXT);
}

function startQuoteAlerts() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const store = PropertiesService.getScriptProperties();
    smsSettings_(store.getProperties());
    Gmail.Users.getProfile('me');
    if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'checkQuoteAlerts')) {
      ScriptApp.newTrigger('checkQuoteAlerts').timeBased().everyMinutes(1).create();
    }
    if (!store.getProperty('quote.start')) {
      store.setProperty('quote.start', String(Date.now()));
    }
    store.deleteProperty('quote.paused');
  } finally {
    lock.releaseLock();
  }
}

function stopQuoteAlerts() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const store = PropertiesService.getScriptProperties();
    store.deleteProperty('quote.start');
    for (const trigger of ScriptApp.getProjectTriggers()) {
      if (trigger.getHandlerFunction() === 'checkQuoteAlerts') ScriptApp.deleteTrigger(trigger);
    }
    store.deleteProperty('quote.cursor');
    store.deleteProperty('quote.paused');
  } finally {
    lock.releaseLock();
  }
}

function checkQuoteAlerts() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    const store = PropertiesService.getScriptProperties();
    const state = store.getProperties();
    if (!state['quote.start'] || state['quote.paused']) return;
    const settings = smsSettings_(state);
    const now = Date.now();
    const since = Math.max(Number(state['quote.start']), Number(state['quote.cursor'] || 0) - OVERLAP_MS);
    // Gmail's date query is in whole seconds. Check the precise cutoff below.
    const query = QUOTE_QUERY + ' after:' + (Math.floor(since / 1000) - 1);
    let pageToken;
    do {
      const options = { q: query, maxResults: 100 };
      if (pageToken) options.pageToken = pageToken;
      const page = Gmail.Users.Messages.list('me', options);
      for (const item of page.messages || []) {
        const key = RECEIPT_PREFIX + item.id;
        if (state[key]) continue;
        const quote = readQuote_(item.id);
        if (!quote || quote.received < since || quote.received > now) continue;
        sendQuote_(store, key, quote.received, settings);
        state[key] = String(quote.received);
      }
      pageToken = page.nextPageToken;
    } while (pageToken);

    // Only advance after all pages were processed. Revisit a full day to catch
    // messages indexed late, then discard receipts outside the NEXT scan window.
    store.setProperty('quote.cursor', String(now));
    const keepFrom = Math.max(Number(state['quote.start']), now - OVERLAP_MS);
    for (const key of Object.keys(state)) {
      if (key.startsWith(RECEIPT_PREFIX) && Number(state[key].split('|')[0]) < keepFrom) {
        store.deleteProperty(key);
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function readQuote_(id) {
  const message = Gmail.Users.Messages.get('me', id, {
    format: 'metadata', metadataHeaders: ['From', 'Subject', 'Authentication-Results'],
    fields: 'internalDate,labelIds,payload/headers'
  });
  if ((message.labelIds || []).some(label => ['SPAM', 'TRASH', 'DRAFT', 'SENT'].includes(label))) return null;
  const headers = {};
  for (const h of message.payload.headers || []) {
    const name = h.name.toLowerCase();
    // Gmail's own topmost result takes precedence over any forwarded results.
    if (name === 'authentication-results' && !/^\s*mx\.google\.com\s*;/i.test(h.value)) continue;
    if (!(name in headers)) headers[name] = h.value;
  }
  const from = (headers.from || '').trim();
  const mailbox = (from.match(/<([^<>]+)>$/) || [null, from])[1].toLowerCase();
  const received = Number(message.internalDate);
  if (mailbox !== QUOTE_SENDER || !QUOTE_SUBJECTS.includes(headers.subject) || !Number.isFinite(received)) return null;
  const checks = (headers['authentication-results'] || '').split(';');
  const authenticated = checks.some(check =>
    /^\s*dmarc=pass\b/i.test(check) && /\bheader\.from=formspree\.io(?=\s|$)/i.test(check) ||
    /^\s*dkim=pass\b/i.test(check) && /\bheader\.(?:i=[^\s@]*@|d=)(?:[a-z0-9-]+\.)*formspree\.io(?=\s|$)/i.test(check)
  );
  if (!authenticated) return null;
  return { received };
}

function smsSettings_(properties) {
  const sid = (properties.TWILIO_ACCOUNT_SID || '').trim();
  const token = (properties.TWILIO_AUTH_TOKEN || '').trim();
  const from = (properties.TWILIO_FROM_NUMBER || '').trim();
  const to = (properties.ALERT_TO_NUMBER || '').trim();
  if (!/^AC[0-9a-f]{32}$/i.test(sid) || !/^[0-9a-f]{32}$/i.test(token)) {
    throw new Error('Check the Twilio SID and rotated token in Script Properties.');
  }
  if (!/^\+[1-9]\d{7,14}$/.test(to) || (from && (!/^\+[1-9]\d{7,14}$/.test(from) || from === to))) {
    throw new Error('Check the mobile number. For a paid sender, use a different SMS-capable Twilio number. Use international format.');
  }
  return { sid, token, from, to };
}

function sendQuote_(store, key, received, settings) {
  // Claim BEFORE the POST. A timeout can mean Twilio accepted the message but
  // its reply was lost. An ambiguous attempt is kept for manual reconciliation.
  store.setProperty(key, received + '|attempted');
  let response;
  try {
    response = UrlFetchApp.fetch('https://api.twilio.com/2010-04-01/Accounts/' + settings.sid + '/Messages.json', {
      method: 'post',
      headers: { Authorization: 'Basic ' + Utilities.base64Encode(settings.sid + ':' + settings.token) },
      payload: settings.from
        ? { From: settings.from, To: settings.to, Body: ALERT_TEXT }
        : { To: settings.to, Body: 'sms_internal_alerts' },
      muteHttpExceptions: true, followRedirects: false
    });
  } catch {
    throw new Error('Unconfirmed SMS attempt. Compare this execution time with Twilio Messaging Logs. Automatic resend suppressed.');
  }
  const status = response.getResponseCode();
  if (status === 429) {
    // Twilio guarantees a 429 was not processed. The next timer can retry.
    store.deleteProperty(key);
    throw new Error('Twilio rate limit reached. Will retry on a later check.');
  }
  if (status >= 400 && status < 500 && status !== 408) {
    store.setProperty('quote.paused', String(status));
    store.deleteProperty(key);
    throw new Error('Twilio rejected the SMS (HTTP ' + status + '). Fix the sender or credentials, then run startQuoteAlerts.');
  }
  let result;
  try { result = JSON.parse(response.getContentText()); } catch { /* Ambiguous response. */ }
  if (status !== 201 || !/^SM[0-9a-f]{32}$/i.test(result && result.sid)) {
    throw new Error('Unconfirmed SMS response (HTTP ' + status + '). Check Twilio Messaging Logs. Automatic resend suppressed.');
  }
  store.setProperty(key, received + '|' + result.sid);
}
