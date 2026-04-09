// Nexora – Auth & History manager
const Auth = {
    _KEY:  'nexora_user',
    _HIST: 'nexora_history',

    getUser() {
        try { return JSON.parse(localStorage.getItem(this._KEY)); } catch { return null; }
    },

    login(username) {
        const u = (username || '').trim();
        if (u.length < 2) return false;
        localStorage.setItem(this._KEY, JSON.stringify({ username: u, loginAt: new Date().toISOString() }));
        return true;
    },

    logout() {
        localStorage.removeItem(this._KEY);
        window.location.href = 'index.html';
    },

    requireAuth() {
        if (!this.getUser()) window.location.href = 'index.html';
    },

    requireNoAuth() {
        if (this.getUser()) window.location.href = 'dashboard.html';
    },

    saveHistory(data) {
        try {
            const hist = JSON.parse(localStorage.getItem(this._HIST) || '[]');
            hist.unshift({ ...data, ts: new Date().toISOString() });
            localStorage.setItem(this._HIST, JSON.stringify(hist.slice(0, 30)));
        } catch (e) { console.warn('History save failed:', e); }
    },

    getHistory() {
        try { return JSON.parse(localStorage.getItem(this._HIST) || '[]'); } catch { return []; }
    },

    clearHistory() {
        localStorage.removeItem(this._HIST);
    }
};
