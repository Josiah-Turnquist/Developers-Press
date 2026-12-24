/* Keeps the garden between visits. It always saves in this browser. When the game runs as a claude.ai
   artifact it also saves to the player's own private space there, so it follows them to other devices. */
(function (G) {
  'use strict';
  const KEY = 'rootmates-save'; let cloud = null, sending = false, waiting = null, timer = null;
  const read = t => { try { const s = JSON.parse(t); return s && s.v === 1 && Array.isArray(s.plants) ? s : null; } catch { return null; } };
  /* The garden with the most care put into it wins. "era" goes up when a player starts over. */
  const better = (a, b) => !b || (a.era !== b.era ? a.era > b.era : a.xp !== b.xp ? a.xp > b.xp : a.savedAt > b.savedAt);
  async function send() {
    if (!cloud || sending || !waiting) return; const text = waiting; waiting = null; sending = true;
    try { await cloud.set({ json: text }); G.save.linked = true; } catch { G.save.linked = false; /* visitors may not be allowed to save here. The copy in this browser is still safe */ }
    sending = false; if (waiting) setTimeout(send, 1500);
  }
  G.save = {
    better, linked: false, /* linked: true only once a save to the account has really worked */
    load() { try { return read(localStorage.getItem(KEY)); } catch { return null; } },
    write(state) {
      state.savedAt = Date.now(); const text = JSON.stringify(state);
      try { localStorage.setItem(KEY, text); } catch { /* private window, or storage is full */ }
      if (cloud) { waiting = text; clearTimeout(timer); timer = setTimeout(send, 1800); }
    },
    /* Looks for a saved garden on claude.ai. Returns it, or null. */
    async connect() {
      const use = globalThis.claude?.use; if (!use) return null;
      try {
        const [db, user] = await Promise.all([globalThis.claude.use('db'), globalThis.claude.use('user')]), id = await user?.id?.(); if (!db || !id) return null;
        const doc = db.doc('data/users/' + id + '/save'), snap = await doc.get();
        if (!snap.exists && snap.metadata?.fromCache) return null; /* not a real answer, so do not risk writing over anything */
        cloud = doc; G.save.linked = snap.exists; return snap.exists ? read(snap.data().json) : null;
      } catch { return null; }
    },
    async refresh() { if (!cloud) return null; try { const s = await cloud.get(); return s.exists && !s.metadata?.fromCache ? read(s.data().json) : null; } catch { return null; } }
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
