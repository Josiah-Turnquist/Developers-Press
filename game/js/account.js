'use strict';
/* A second copy of the save. A browser can throw its saves away, and a phone cannot see what the computer saved.
   On claude.ai the game also keeps a copy with the player's account, where only that player can read it.
   Anywhere else nothing in here does anything, and the copy in the browser is the only one. */

const Account = {
  doc: null, due: false, busy: false,

  async start() {
    const C = window.claude, hot = C && C.hot; if (hot && hot.snapshot) hot.snapshot(() => Game.all()); if (hot && hot.ready) hot.ready(s => this.take(s));      // the page was replaced by a newer one while it was open
    if (!C || !C.use) return;
    try {
      const [db, user] = await Promise.all([C.use('db'), C.use('user')]), id = db && user ? await user.id() : null; if (!id) return; const doc = db.doc(`data/users/${id}/save`); let first = true;
      doc.onSnapshot(s => {
        if (s.metadata.fromCache || s.metadata.hasPendingWrites) return; const d = s.exists ? s.data() : null; this.doc = doc; if (d && d.text) { try { this.take(JSON.parse(d.text)); } catch (_) {} }
        if (first) { first = false; if (Game.when > (d ? d.when || 0 : 0)) this.save(); }      // this device is ahead
      }, () => { this.doc = null; });
    } catch (_) {}
  },

  /* Go on from another save if it is newer than the one here. Never in the middle of playing. */
  take(s) {
    if (!s || !(s.when > Game.when) || (Game.state !== 'load' && Game.state !== 'title')) return; const look = () => JSON.stringify(Game.dogInfo), was = look(); Game.adopt(s, !Game.when); Game.store();
    if (Game.state !== 'title' || !$('over').hidden) return; if (look() === was) Menu.title(); else Game.title();
  },

  /* The save without the photos of a run, which are only kept on this device. */
  light() { const a = Game.all(); return a.run && a.run.snaps ? { ...a, run: { ...a.run, snaps: undefined } } : a; },

  /* Called after every save in the browser. It waits a moment first, so dragging a slider is one save and not fifty. */
  save() { this.due = true; if (this.doc && !this.busy) this.send(); },
  async send() {
    const wait = s => new Promise(r => setTimeout(r, s * 1000)); let tries = 0; this.busy = true;
    while (this.due && this.doc) {
      await wait(1.5); this.due = false;
      try { await this.doc.set({ when: Game.when, text: JSON.stringify(this.light()) }); tries = 0; } catch (e) { if (e && (e.code === 'unavailable' || e.code === 'resource_exhausted') && ++tries < 4) { this.due = true; await wait(5 * tries); } else this.doc = null; }
    }
    this.busy = false;
  },
};
