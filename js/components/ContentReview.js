// ContentReview - 内容复盘
const ContentReview = {
  template: `
    <div>
      <div class="page-header">
        <h1>📝 内容复盘</h1>
        <div class="subtitle">记录每天的数据表现与复盘思考</div>
      </div>

      <div class="review-form-card">
        <textarea class="input-field" v-model="newContent" placeholder="今天的数据怎么样？哪些视频表现好？学到了什么？"></textarea>
        <button class="btn btn-primary btn-sm" @click="addReview">记录复盘</button>
      </div>

      <div class="review-list" v-if="sortedReviews.length">
        <div v-for="r in sortedReviews" :key="r.id" class="review-item">
          <div class="review-header">
            <span class="review-date">{{ r.date }}</span>
            <button class="btn btn-sm btn-danger" @click="confirmDel(r.id)">删除</button>
          </div>
          <div class="review-content">{{ r.content }}</div>
        </div>
      </div>
      <div class="empty-state" v-else>还没有复盘记录，开始记录今天的复盘吧</div>
    </div>
  `,
  props: ['notes'],
  emits: ['add', 'delete'],
  data() { return { newContent: '' }; },
  computed: {
    sortedReviews() {
      return [...this.notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },
  methods: {
    addReview() {
      const c = this.newContent.trim();
      if (!c) return;
      this.$emit('add', {
        id: Utils.id(),
        content: c,
        date: Utils.today(),
        createdAt: new Date().toISOString()
      });
      this.newContent = '';
    },
    confirmDel(id) { if (confirm('删除此条复盘？')) this.$emit('delete', id); }
  }
};
