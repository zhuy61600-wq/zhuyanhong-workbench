// WeeklySummary - 周爆款汇总（实时数据）
const WeeklySummary = {
  template: `
    <div>
      <div class="page-header">
        <h1>📅 爆款周汇总</h1>
        <div class="date-tag">{{ Utils.weekRange() }} · 更新于 {{ updateTime }}</div>
      </div>

      <div class="empty-state" v-if="loading" style="padding:60px 0;">
        <div style="font-size:36px;margin-bottom:12px;">⏳</div>
        正在加载数据...
      </div>

      <template v-else-if="items.length">
        <div class="weekly-badge">
          <div class="day">{{ topCount }}</div>
          <div class="info">本周共有 {{ totalTopics }} 个爆款话题<br>平均热度 {{ avgHot }}</div>
        </div>

        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-value" style="color:var(--accent)">{{ totalTopics }}</div>
            <div class="stat-label">本周话题</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:var(--warning)">{{ avgHot }}</div>
            <div class="stat-label">平均热度</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:var(--success)">{{ bestCategory }}</div>
            <div class="stat-label">本周热门品类</div>
          </div>
          <div class="stat-card">
            <div class="stat-value" style="color:var(--danger)">{{ maxHotVal }}</div>
            <div class="stat-label">最高热度</div>
          </div>
        </div>

        <div class="video-section">
          <div class="video-section-title">📊 本周TOP10</div>
          <div class="video-list">
            <div v-for="(v, idx) in top10" :key="v.url"
              class="video-item" style="cursor:pointer;" @click="openDouyin(v)">
              <div class="video-rank" :class="'top' + (idx+1)">
                <span v-if="idx < 3">{{ ['🥇','🥈','🥉'][idx] }}</span>
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <div class="video-info">
                <div class="video-title">{{ v.title }}</div>
                <div class="video-meta">
                  <span>🔥 {{ formatHot(v.hotValue) }}</span>
                  <span class="tag" :class="'tag-' + v.tagColor">{{ v.category }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <div class="empty-state" v-else>暂无数据</div>
    </div>
  `,
  props: [],
  data() { return { items: [], loading: false, updateTime: '' }; },
  computed: {
    totalTopics() { return this.items.length; },
    topCount() {
      const threshold = Math.max(...this.items.map(i => parseInt(i.hotValue) || 0)) * 0.7;
      return this.items.filter(i => parseInt(i.hotValue) >= threshold).length;
    },
    avgHot() {
      if (!this.items.length) return '0';
      const avg = this.items.reduce((s, i) => s + (parseInt(i.hotValue) || 0), 0) / this.items.length;
      return this.formatHot(Math.round(avg));
    },
    maxHotVal() { return this.formatHot(Math.max(...this.items.map(i => parseInt(i.hotValue) || 0))); },
    bestCategory() {
      const cats = {};
      this.items.forEach(i => { cats[i.category] = (cats[i.category] || 0) + 1; });
      return Object.entries(cats).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
    },
    top10() { return [...this.items].sort((a, b) => parseInt(b.hotValue) - parseInt(a.hotValue)).slice(0, 10); }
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
          this.items = data.list.map(item => {
            const cls = Utils.classifyCategory(item.title);
            return { title: item.title, url: item.url, hotValue: item.hot_value || '0', category: cls.category, tagColor: cls.color };
          });
        }
      } catch (e) { console.error(e); }
      finally { this.loading = false; }
    },
    openDouyin(item) { window.open(item.url, '_blank'); }
  },
  mounted() { this.fetchData(); }
};
