// MemoView - 备忘录
const MemoView = {
  template: `
    <div>
      <div class="page-header">
        <h1>📌 备忘录</h1>
        <div class="subtitle">快速记录灵感与备忘</div>
      </div>

      <div class="card" style="margin-bottom: 16px;">
        <textarea class="input-field memo-form-textarea" v-model="newText" placeholder="记点什么..." rows="2"></textarea>
        <button class="btn btn-primary btn-sm" @click="add">添加备忘</button>
      </div>

      <div class="memo-grid" v-if="sortedMemos.length">
        <div v-for="m in sortedMemos" :key="m.id" class="memo-card">
          <button class="memo-delete" @click="confirmDel(m.id)">
            <i data-lucide="x"></i>
          </button>
          <div class="memo-text">{{ m.text }}</div>
          <div class="memo-date">{{ m.date }}</div>
        </div>
      </div>
      <div class="empty-state" v-else>暂无备忘</div>
    </div>
  `,
  props: ['notes'],
  emits: ['add', 'delete'],
  data() { return { newText: '' }; },
  computed: {
    sortedMemos() {
      return [...this.notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },
  methods: {
    add() {
      const t = this.newText.trim();
      if (!t) return;
      this.$emit('add', {
        id: Utils.id(),
        text: t,
        date: Utils.today(),
        createdAt: new Date().toISOString()
      });
      this.newText = '';
    },
    confirmDel(id) { if (confirm('删除此备忘？')) this.$emit('delete', id); }
  },
  updated() { lucide.createIcons(); }
};
