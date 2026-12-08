/**
 * OPTIONAL: post the menu by email.
 * Niki emails a photo of her hand-drawn menu to herself with the subject "menu".
 * Every 10 minutes this checks her inbox and puts the photo on the site.
 * The first line of the email (if any) becomes the week label, e.g. "Week of Dec 14".
 *
 * Turn on: in the Apps Script editor, pick "turnOnEmailMenu" in the function menu and press Run (once).
 * Turn off: run "turnOffEmailMenu".
 */

function turnOnEmailMenu() {
  turnOffEmailMenu();
  ScriptApp.newTrigger('checkMenuEmail').timeBased().everyMinutes(10).create();
}

function turnOffEmailMenu() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'checkMenuEmail'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
}

function checkMenuEmail() {
  if (!token_()) return;
  const me = Session.getEffectiveUser().getEmail();
  const threads = GmailApp.search('from:' + me + ' subject:menu has:attachment is:unread newer_than:3d', 0, 5);
  threads.forEach(function (th) {
    th.getMessages().forEach(function (msg) {
      if (!msg.isUnread()) return;
      const img = msg.getAttachments().filter(function (a) { return /^image\/(jpeg|png|webp)/.test(a.getContentType()); })[0];
      if (img) {
        const type = img.getContentType().replace('image/', '');
        const dataUrl = 'data:image/' + type + ';base64,' + Utilities.base64Encode(img.getBytes());
        const path = uploadImage(dataUrl, 'menu');
        const f = getFile_('settings.json');
        const s = JSON.parse(f.text);
        s.menu = s.menu || {};
        s.menu.image = path;
        const firstLine = (msg.getPlainBody() || '').split('\n').map(function (l) { return l.trim(); })
          .filter(function (l) { return l; })[0];
        if (firstLine && firstLine.length < 60) s.menu.week = firstLine;
        saveSettings(JSON.stringify(s), f.sha);
      }
      msg.markRead();
    });
  });
}
