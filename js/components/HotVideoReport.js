// HotVideoReport - 爆款日报（实时抖音热点排行）
const HotVideoReport = {
  template: `
    <div>
      <div class="page-header">
        <h1>🔥 爆款日报</h1>
        <div class="date-tag">{{ Utils.todayCN() }} · 更新于 {{ updateTime }}</div>
      </div>

      <!-- 今日统计 -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-value" style="color:var(--accent)">{{ totalTopics }}</div>
          <div class="stat-label">今日热点话题</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--danger)">{{ maxHot }}</div>
          <div class="stat-label">最高热度</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--warning)">{{ totalViews }}</div>
          <div class="stat-label">累计播放</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--success)">{{ top3Cats }}</div>
          <div class="stat-label">热门品类</div>
        </div>
      </div>

      <!-- 分类 + 刷新 -->
      <div class="category-bar">
        <button class="cat-btn" :class="{ active: c === currentCat }"
          v-for="c in categories" :key="c" @click="currentCat = c">{{ c }}</button>
        <button class="cat-btn" @click="fetchData" :disabled="loading" style="margin-left:auto;">
          {{ loading ? '更新中...' : '🔄 刷新' }}
        </button>
      </div>

      <!-- 加载 -->
      <div class="empty-state" v-if="loading" style="padding:60px 0;">
        <div style="font-size:36px;margin-bottom:12px;">⏳</div>
        正在加载抖音实时热点...
      </div>

      <!-- 爆款排行 -->
      <template v-else-if="filteredList.length">
        <div class="video-section">
          <div class="video-section-title">🏆 抖音热点排行（当日爆款）</div>
        <div class="video-list">
          <div v-for="(v, idx) in filteredList" :key="v.url"
            class="video-item" style="cursor:pointer;"
            @click="openDouyin(v)">
            <div class="video-rank" :class="'top' + (idx+1)">
              <span v-if="idx < 3">{{ ['🥇','🥈','🥉'][idx] }}</span>
              <span v-else>{{ idx + 1 }}</span>
            </div>
            <div class="video-info">
              <div class="video-title">{{ v.title }}</div>
              <div class="video-meta">
                <span>🔥 热度 {{ formatHot(v.hotValue) }}</span>
                <span>👁 {{ formatNum(v.views) }} 次播放</span>
                <span class="tag" :class="'tag-' + v.tagColor">{{ v.category }}</span>
              </div>
              <div class="video-meta" style="margin-top:4px;font-size:11px;">
                <span>📹 {{ v.videoCount }} 条相关视频</span>
                <span v-if="v.label === 1">💥 爆</span>
                <span v-else-if="v.label === 3">🔥 热</span>
                <span v-else-if="v.label === 9">✨ 新</span>
                <span v-else-if="v.label === 17">🎵 音乐</span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 空 -->
      <div class="empty-state" v-else>
        <div style="font-size:36px;margin-bottom:12px;">📡</div>
        暂无数据，点刷新重试
      </div>

      <div style="margin-top:16px;font-size:11px;color:var(--text-tertiary);text-align:center;">
        数据来源：抖音实时热搜 · 点击条目跳转抖音搜索
      </div>
    </div>
  `,
  props: [],
  data() {
    return {
      items: [],
      currentCat: '全部',
      loading: false,
      updateTime: ''
    };
  },
  computed: {
    categories() {
      return ['全部', ...new Set(this.items.map(i => i.category))];
    },
    filteredList() {
      if (this.currentCat === '全部') return this.items;
      return this.items.filter(i => i.category === this.currentCat);
    },
    totalTopics() { return this.items.length; },
    maxHot() {
      if (!this.items.length) return '0';
      const max = Math.max(...this.items.map(i => parseInt(i.hotValue) || 0));
      return this.formatHot(max);
    },
    totalViews() {
      const total = this.items.reduce((s, i) => s + (parseInt(i.views) || 0), 0);
      return this.formatNum(total);
    },
    top3Cats() {
      const cats = {};
      this.items.forEach(i => { cats[i.category] = (cats[i.category] || 0) + 1; });
      const sorted = Object.entries(cats).sort((a, b) => b[1] - a[1]);
      return sorted.slice(0, 3).map(c => c[0]).join(' · ') || '-';
    }
  },
  methods: {
    formatHot(v) {
      const n = parseInt(v);
      if (!n) return '0';
      if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
      if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
      return String(n);
    },
    formatNum(n) {
      if (!n) return '0';
      if (n >= 100000000) return (n / 100000000).toFixed(1) + '亿';
      if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
      if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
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
            return {
              title: item.title,
              url: item.url,
              hotValue: item.hot_value || '0',
              views: item.extra?.view_count || 0,
              videoCount: item.extra?.video_count || 0,
              label: item.extra?.label || 0,
              category: cls.category,
              tagColor: cls.color
            };
          });
        }
      } catch (e) {
        console.error('获取抖音热点失败:', e);
      } finally {
        this.loading = false;
      }
    },
    openDouyin(item) {
      window.open(item.url, '_blank');
    }
  },
  mounted() {
    this.fetchData();
  }
};
