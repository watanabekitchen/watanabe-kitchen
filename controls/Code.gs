/**
 * Watanabe Kitchen — Kitchen Controls
 * A private phone app (Google Apps Script web app) that edits the order page's
 * settings.json on GitHub: open days, time windows, menu, bulletin, page text.
 *
 * Setup: see SETUP.md in this folder. You never need to edit this file.
 */

const SITE = {
  owner:  'watanabekitchen',          // GitHub account that holds the site
  repo:   'watanabe-kitchen',           // repository name
  branch: 'main',
  path:   '',                   // folder of the order page inside the repo ('' if it's at the top)
  url:    'https://watanabekitchen.github.io/watanabe-kitchen/'
};

/* ---------- web app entry ---------- */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Controls')
    .setTitle('Kitchen Controls')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

/* ---------- called from the phone screen ---------- */
function getState() {
  const token = token_();
  if (!token) return { configured: false, siteUrl: SITE.url };
  const f = getFile_('settings.json');
  return {
    configured: true,
    siteUrl: SITE.url,
    sha: f.sha,
    settings: JSON.parse(f.text)
  };
}

function saveToken(token) {
  token = String(token || '').trim();
  if (!token) throw new Error('Paste the GitHub key first.');
  PropertiesService.getScriptProperties().setProperty('GITHUB_TOKEN', token);
  try { getFile_('settings.json'); }
  catch (e) {
    PropertiesService.getScriptProperties().deleteProperty('GITHUB_TOKEN');
    throw new Error('That key did not work: ' + e.message);
  }
  return getState();
}

/** Saves settings. baseSha guards against two phones overwriting each other. */
function saveSettings(json, baseSha) {
  const s = JSON.parse(json);
  s.updated = new Date().toISOString();
  const text = JSON.stringify(s, null, 2) + '\n';
  const res = putFile_('settings.json', Utilities.base64Encode(text, Utilities.Charset.UTF_8),
                       'Kitchen Controls: update menu & schedule', baseSha);
  return { sha: res.content.sha, updated: s.updated };
}

/** Uploads a photo (data URL from the phone, already resized) and returns its site path. */
function uploadImage(dataUrl, kind) {
  const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) throw new Error('That file is not a photo.');
  kind = String(kind || 'photo').replace(/[^a-z0-9-]/gi, '').slice(0, 20) || 'photo';
  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const rel = 'media/' + kind + '-' + Utilities.formatDate(new Date(), 'Etc/UTC', 'yyyyMMdd-HHmmss') + '.' + ext;
  putFile_(rel, m[2], 'Kitchen Controls: new ' + kind + ' photo', null);
  return rel;
}

/* ---------- GitHub helpers ---------- */
function token_() {
  return PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
}
function api_(method, rel, body) {
  const url = 'https://api.github.com/repos/' + SITE.owner + '/' + SITE.repo + '/contents/' +
              [SITE.path, rel].filter(String).join('/') + (method === 'get' ? '?ref=' + SITE.branch : '');
  const opt = {
    method: method,
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + token_(),
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    }
  };
  if (body) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(body); }
  const r = UrlFetchApp.fetch(url, opt);
  const code = r.getResponseCode();
  let data = {};
  try { data = JSON.parse(r.getContentText()); } catch (e) {}
  if (code === 409 || (code === 422 && /sha/i.test(data.message || ''))) {
    throw new Error('The site was changed from somewhere else. Reload this page and try again.');
  }
  if (code === 401 || code === 403) throw new Error('GitHub refused the key (' + code + '). It may have expired.');
  if (code >= 300) throw new Error('GitHub error ' + code + ': ' + (data.message || ''));
  return data;
}
function getFile_(rel) {
  const d = api_('get', rel);
  const text = Utilities.newBlob(Utilities.base64Decode(d.content.replace(/\n/g, ''))).getDataAsString('UTF-8');
  return { sha: d.sha, text: text };
}
function putFile_(rel, base64, message, sha) {
  const body = { message: message, content: base64, branch: SITE.branch };
  if (sha) body.sha = sha;
  return api_('put', rel, body);
}
