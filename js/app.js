// App 主程序
const { createApp, nextTick } = Vue;

const app = createApp({
  data() {
    return {
      currentView: 'daily',
      tasks: Store.getTasks(),
      memos: Store.getMemos(),
      reviewNotes: Store.getReviews(),
      theme: Store.getTheme(),
      // 导航
      navItems: [
        { id: 'daily', label: '每日计划', icon: 'clipboard-list' },
        { id: 'inspiration', label: '选品灵感', icon: 'lightbulb' },
        { id: 'hotreport', label: '爆款日报', icon: 'flame' },
        { id: 'video', label: '视频参考', icon: 'video' },
        { id: 'ai', label: 'AI助手', icon: 'bot' },
        { id: 'weekly', label: '周汇总', icon: 'calendar-range' },
        { id: 'review', label: '内容复盘', icon: 'message-square-text' },
        { id: 'memo', label: '备忘录', icon: 'sticky-note' },
        { id: 'dashboard', label: '数据看板', icon: 'bar-chart-3' },
      ],
      // 选品灵感 & 爆款日报 & 周汇总 & 数据看板 — 由各组件内部通过 API 实时获取抖音热搜
    };
  },
  methods: {
    // 任务
    addTask(task) { this.tasks = Store.addTask(task); },
    toggleTask(id) { this.tasks = Store.toggleTask(id); },
    deleteTask(id) { this.tasks = Store.deleteTask(id); },
    // 复盘
    addReview(r) { this.reviewNotes = Store.addReview(r); },
    deleteReview(id) { this.reviewNotes = Store.deleteReview(id); },
    // 备忘录
    addMemo(m) { this.memos = Store.addMemo(m); },
    deleteMemo(id) { this.memos = Store.deleteMemo(id); },
    // 主题
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light';
      Store.saveTheme(this.theme);
      document.documentElement.setAttribute('data-theme', this.theme);
      nextTick(() => lucide.createIcons());
    },
  },
  mounted() {
    document.documentElement.setAttribute('data-theme', Store.getTheme());
    this.theme = Store.getTheme();
    nextTick(() => lucide.createIcons());
  },
  watch: {
    tasks: { handler() { nextTick(() => lucide.createIcons()); }, deep: true },
    memos: { handler() { nextTick(() => lucide.createIcons()); }, deep: true },
    reviewNotes: { handler() { nextTick(() => lucide.createIcons()); }, deep: true },
  }
});

// 注册组件
// 注册全局属性，所有组件模板中可直接使用 Utils.xxx()
app.config.globalProperties.Utils = Utils;

app.component('daily-plan', DailyPlan);
app.component('product-inspiration', ProductInspiration);
app.component('hot-video-report', HotVideoReport);
app.component('video-reference', VideoReference);
app.component('ai-assistant', AIAssistant);
app.component('weekly-summary', WeeklySummary);
app.component('content-review', ContentReview);
app.component('memo-view', MemoView);
app.component('data-dashboard', DataDashboard);

app.mount('#app');
