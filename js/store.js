// 数据存储层
const Store = {
  _prefix: 'zyh_',
  _get(key) {
    try { return JSON.parse(localStorage.getItem(this._prefix + key)) ?? null; }
    catch { return null; }
  },
  _set(key, data) { localStorage.setItem(this._prefix + key, JSON.stringify(data)); },

  // 任务
  getTasks() { return this._get('tasks') ?? []; },
  saveTasks(t) { this._set('tasks', t); },
  addTask(task) { const t = this.getTasks(); t.unshift(task); this.saveTasks(t); return t; },
  toggleTask(id) { const t = this.getTasks(); const i = t.findIndex(x => x.id === id); if(i>-1){t[i].done=!t[i].done;this.saveTasks(t);} return t; },
  deleteTask(id) { const t = this.getTasks().filter(x => x.id !== id); this.saveTasks(t); return t; },

  // 灵感
  getInspirations() { return this._get('inspirations') ?? []; },
  saveInspirations(t) { this._set('inspirations', t); },

  // 复盘
  getReviews() { return this._get('reviews') ?? []; },
  saveReviews(t) { this._set('reviews', t); },
  addReview(r) { const t = this.getReviews(); t.unshift(r); this.saveReviews(t); return t; },
  deleteReview(id) { const t = this.getReviews().filter(x => x.id !== id); this.saveReviews(t); return t; },

  // 备忘录
  getMemos() { return this._get('memos') ?? []; },
  saveMemos(t) { this._set('memos', t); },
  addMemo(m) { const t = this.getMemos(); t.unshift(m); this.saveMemos(t); return t; },
  deleteMemo(id) { const t = this.getMemos().filter(x => x.id !== id); this.saveMemos(t); return t; },

  // 主题
  getTheme() { return this._get('theme') ?? 'light'; },
  saveTheme(t) { this._set('theme', t); },

  // AI 聊天记录
  getAiMessages() { return this._get('ai_messages') ?? []; },
  saveAiMessages(t) { this._set('ai_messages', t); },
  addAiMessage(msg) {
    const t = this.getAiMessages();
    t.push(msg);
    if (t.length > 100) t.splice(0, t.length - 100);
    this.saveAiMessages(t);
    return t;
  },
  clearAiMessages() { this._set('ai_messages', []); return []; },

  // AI 设置
  getAiSettings() { return this._get('ai_settings') ?? { apiKey: '', model: 'deepseek-chat' }; },
  saveAiSettings(s) { this._set('ai_settings', s); },
};
