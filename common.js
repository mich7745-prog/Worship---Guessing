// 主持畫面和手機畫面共用
window.Common = {
  // 忽略標點、空格、大小寫、繁簡，以及「祢／你」這類異體字
  norm(s) {
    return String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
      .replace(/[祢袮妳您]/g, '你').replace(/[祂她]/g, '他').replace(/裏/g, '裡').replace(/臺/g, '台').replace(/甚麼/g, '什麼').replace(/着/g, '著')
      .replace(/[^\x00-\x7f]/g, c => window.T2S?.[c] || c);
  },
  // 分數高的在前，同分比平均作答時間
  rank(names, results) {
    const m = {};
    for (const u in names || {}) m[u] = { u, name: String(names[u]), p: 0, ms: 0, n: 0 };
    for (const r of Object.values(results || {})) for (const u in r) if (m[u]) { m[u].p += r[u].p; m[u].ms += r[u].ms; m[u].n++; }
    return Object.values(m).sort((a, b) => b.p - a.p || (a.n ? a.ms / a.n : 0) - (b.n ? b.ms / b.n : 0));
  },
  async connect() {
    const c = window.FIREBASE_CONFIG;
    if (!c) throw new Error('還沒設定 Firebase，請先完成 config.js。');
    if (!c.databaseURL) throw new Error('多人房間還沒啟用：config.js 缺少 databaseURL。');
    if (!firebase.apps.length) {
      firebase.initializeApp(c);
      if (c.emulator) { firebase.auth().useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); firebase.database().useEmulator('127.0.0.1', 9000); }
    }
    const auth = firebase.auth();
    const user = await new Promise((ok, no) => { const off = auth.onAuthStateChanged(u => { off(); ok(u); }, no); }) || (await auth.signInAnonymously()).user;
    return { db: firebase.database(), uid: user.uid };
  }
};
