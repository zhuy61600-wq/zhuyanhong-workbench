// DataDashboard - 数据看板（实时数据）
const DataDashboard = {
  template: `
    <div>
      <div class="page-header">
        <h1>📊 数据看板</h1>
        <div class="subtitle">带货数据总览 · {{ updateTime }}</div>
      </div>

      <div class="empty-state" v-if="loading" style="padding:60px 0;">
        <div style="font-size:36px;margin-bottom:12px;">⏳</div>
        正在加载...
      </div>

      <template v-else>
        <div class="dashboard-grid">
          <div class="dashboard-card">
            <div class="big-num">{{ tasks.length }}</div>
            <div class="card-label">今日任务</div>
          </div>
          <div class="dashboard-card">
            <div class="big-num">{{ doneRate }}%</div>
            <div class="card-label">完成率</div>
          </div>
          <div class="dashboard-card">
            <div class="big-num">{{ hotTopics }}</div>
            <div class="card-label">今日爆款话题</div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-value" style="color:var(--accent)">{{ totalTopics }}</div>
            <div class="stat-label">抖音热点总数</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:var(--danger)">{{ maxHot }}</div>
            <div class="stat-label">最高热度</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:var(--warning)">{{ topCategory }}</div>
            <div class="stat-label">最热品类</div>
          </div>
        </div>

        <div class="chart-box" style="margin-bottom:20px;">
          <div class="card-title" style="margin-bottom:12px;">品类占比</div>
          <canvas ref="categoryChart"></canvas>
        </div>
      </template>
    </div>
  `,
  props: ['tasks'],
  data() { return { hotItems: [], chart: null, loading: false, updateTime: '' }; },
  computed: {
    doneRate() {
      if (!this.tasks.length) return 0;
      return Math.round(this.tasks.filter(t => t.done).length / this.tasks.length * 100);
    },
    hotTopics() { return this.hotItems.length; },
    totalTopics() { return this.hotItems.length; },
    maxHot() {
      if (!this.hotItems.length) return '0';
      const max = Math.max(...this.hotItems.map(i => parseInt(i.hotValue) || 0));
      return this.formatHot(max);
    },
    topCategory() {
      const cats = {};
      this.hotItems.forEach(i => { cats[i.category] = (cats[i.category] || 0) + 1; });
      return Object.entries(cats).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
    }
  },
  methods: {
    formatHot(v) {
      const n = parseInt(v);
      if (!n) return '0';
      if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
      return String(n);
    },
    async fetchData() {
      this.loading = true;
      try {
        const res = await fetch('https://uapis.cn/api/v1/misc/hotboard?type=douyin');
        const data = await res.json();
        if (data.list) {
          const now = new Date();
          this.updateTime = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
          this.hotItems = data.list.map(item => {
            return { title: item.title, hotValue: item.hot_value || '0', category: Utils.classifyCategory(item.title).category };
          });
          this.$nextTick(() => this.renderChart());
        }
      } catch (e) { console.error(e); }
      finally { this.loading = false; }
    },
    renderChart() {
      const cats = {};
      this.hotItems.forEach(i => { cats[i.category] = (cats[i.category] || 0) + 1; });
      const labels = Object.keys(cats);
      const data = Object.values(cats);
      const colors = ['#3b5a3b', '#4a9a4a', '#d4a030', '#e85a5a', '#5a8a5a', '#8aaa8a', '#6a8a6a', '#b5d4b5'];

      const ctx = this.$refs.categoryChart?.getContext('2d');
      if (!ctx) return;
      if (this.chart) this.chart.destroy();

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      this.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{ data, backgroundColor: colors.slice(0, labels.length), borderWidth: 0 }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: isDark ? '#9ca3af' : '#5a6a5a', font: { size: 11 }, padding: 16 }
            }
          }
        }
      });
    }
  },
  mounted() { this.fetchData(); },
  beforeUnmount() { if (this.chart) this.chart.destroy(); }
};
