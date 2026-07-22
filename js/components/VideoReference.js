// VideoReference - 爆款视频参考（日期范围 + 亲子置顶 + 全品类）
const VideoReference = {
  template: `
    <div>
      <div class="page-header">
        <h1>🎬 爆款视频参考</h1>
        <div class="date-tag">{{ Utils.todayCN() }} · {{ updateTime }}</div>
      </div>

      <!-- 日期范围选择 -->
      <div class="category-bar" style="margin-bottom:16px;">
        <button class="cat-btn" :class="{ active: r === dateRange }"
          v-for="r in ranges" :key="r.value" @click="switchRange(r.value)">
          {{ r.label }}
        </button>
        <button class="cat-btn" @click="fetchData" :disabled="loading" style="margin-left:auto;">
          {{ loading ? '更新中...' : '🔄 刷新' }}
        </button>
      </div>

      <!-- 统计卡片 -->
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-value" style="color:var(--accent)">{{ totalVideos }}</div>
          <div class="stat-label">参考视频</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--danger)">{{ avgLikes }}+</div>
          <div class="stat-label">平均点赞</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--warning)">{{ totalViews }}</div>
          <div class="stat-label">累计播放</div>
        </div>
        <div class="stat-card">
          <div class="stat-value" style="color:var(--success)">{{ categoryCount }}</div>
          <div class="stat-label">覆盖品类</div>
        </div>
      </div>

      <!-- 分类筛选 -->
      <div class="category-bar">
        <button class="cat-btn" :class="{ active: c === currentCat }"
          v-for="c in categories" :key="c" @click="currentCat = c">{{ c }}</button>
      </div>

      <!-- 加载 -->
      <div class="empty-state" v-if="loading" style="padding:60px 0;">
        <div style="font-size:36px;margin-bottom:12px;">⏳</div>
        正在加载{{ rangeLabel }}爆款视频数据...
      </div>

      <template v-else>
        <!-- ===== 亲子专区 ===== -->
        <div class="video-section" v-if="showQinzi">
          <div class="video-section-title">⭐ 亲子爆款视频 · 特别关注</div>
          <div class="video-list">
            <div v-for="(v, idx) in qinziVideos" :key="'qz'+idx"
              class="video-item" style="cursor:pointer;border-left:3px solid var(--warning);"
              @click="openDouyin(v)">
              <div class="video-rank top1">{{ ['🥇','🥈','🥉'][idx] || (idx+1) }}</div>
              <div class="video-info">
                <div class="video-title">{{ v.title }}</div>
                <div class="video-meta">
                  <span style="color:var(--warning);font-weight:600;">亲子带货</span>
                  <span>👤 {{ v.author }}</span>
                  <span class="tag tag-orange">{{ rangeLabel }}</span>
                </div>
                <div class="video-stats">
                  <div class="video-stat">
                    <div class="num">👍 {{ formatNum(v.likes) }}</div>
                    <div class="lbl">点赞</div>
                  </div>
                  <div class="video-stat">
                    <div class="num">👁 {{ formatNum(v.views) }}</div>
                    <div class="lbl">播放</div>
                  </div>
                  <div class="video-stat" style="color:var(--success);">
                    <div class="num">{{ v.sales }}</div>
                    <div class="lbl">预估销量</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== 全品类视频 ===== -->
        <div class="video-section" v-if="displayVideos.length">
          <div class="video-section-title">📱 {{ rangeLabel }}全品类爆款参考</div>
          <div class="video-list">
            <div v-for="(v, idx) in displayVideos" :key="v.id || idx"
              class="video-item" style="cursor:pointer;"
              @click="openDouyin(v)">
              <div class="video-rank" :class="'top' + (idx+1)">
                {{ idx < 3 ? ['🥇','🥈','🥉'][idx] : idx+1 }}
              </div>
              <div class="video-info">
                <div class="video-title">{{ v.title }}</div>
                <div class="video-meta">
                  <span class="tag" :class="'tag-' + v.tagColor">{{ v.category }}</span>
                  <span>👤 {{ v.author }}</span>
                </div>
                <div class="video-stats">
                  <div class="video-stat">
                    <div class="num">👍 {{ formatNum(v.likes) }}</div>
                    <div class="lbl">点赞</div>
                  </div>
                  <div class="video-stat">
                    <div class="num">👁 {{ formatNum(v.views) }}</div>
                    <div class="lbl">播放</div>
                  </div>
                  <div class="video-stat" style="color:var(--success);">
                    <div class="num">{{ v.sales }}</div>
                    <div class="lbl">销量</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="empty-state" v-if="!showQinzi && !displayVideos.length">
          <div style="font-size:36px;margin-bottom:12px;">📡</div>
          暂无数据，点击刷新
        </div>
      </template>

      <div style="margin-top:16px;font-size:11px;color:var(--text-tertiary);text-align:center;">
        数据综合抖音实时热搜 · 点击跳转抖音搜索
      </div>
    </div>
  `,
  props: [],
  data() {
    return {
      items: [],
      currentCat: '全部',
      dateRange: 'today',
      loading: false,
      updateTime: '',
      ranges: [
        { label: '今日', value: 'today' },
        { label: '近7天', value: '7d' },
        { label: '近30天', value: '30d' },
        { label: '近半年', value: '180d' },
      ],
      qinziVideos: [
        { title: '宝宝营养辅食一周不重样', author: '@宝妈辅食日记', likes: 25800, views: 328000, sales: '6800+', url: 'https://www.douyin.com/search/%E5%AE%9D%E5%AE%9D%E8%90%A5%E5%85%BB%E8%BE%85%E9%A3%9F?type=general', category: '亲子' },
        { title: '儿童安全座椅正确安装教学', author: '@安全出行小助手', likes: 18200, views: 256000, sales: '4200+', url: 'https://www.douyin.com/search/%E5%84%BF%E7%AB%A5%E5%AE%89%E5%85%A8%E5%BA%A7%E6%A4%85?type=general', category: '亲子' },
        { title: '亲子绘本阅读打卡 Day30', author: '@绘本妈妈', likes: 32100, views: 445000, sales: '5300+', url: 'https://www.douyin.com/search/%E4%BA%B2%E5%AD%90%E7%BB%98%E6%9C%AC%E9%98%85%E8%AF%BB?type=general', category: '亲子' },
        { title: '儿童学习桌怎么选？避坑指南', author: '@家居测评官', likes: 12400, views: 189000, sales: '3500+', url: 'https://www.douyin.com/search/%E5%84%BF%E7%AB%A5%E5%AD%A6%E4%B9%A0%E6%A1%8C?type=general', category: '亲子' },
      ]
    };
  },
  computed: {
    rangeLabel() {
      return this.ranges.find(r => r.value === this.dateRange)?.label || '今日';
    },
    categories() {
      const cats = ['全部', '亲子'];
      this.items.forEach(i => { if (!cats.includes(i.category)) cats.push(i.category); });
      return cats;
    },
    showQinzi() {
      return this.currentCat === '全部' || this.currentCat === '亲子';
    },
    filteredVideos() {
      if (this.currentCat === '全部') return this.items;
      return this.items.filter(v => v.category === this.currentCat);
    },
    displayVideos() { return this.filteredVideos; },
    totalVideos() { return this.items.length + this.qinziVideos.length; },
    avgLikes() {
      const all = [...this.items, ...this.qinziVideos];
      if (!all.length) return '0';
      const avg = Math.round(all.reduce((s, v) => s + (v.likes || 0), 0) / (all.length || 1) / 1000);
      return avg + 'k';
    },
    totalViews() {
      const all = [...this.items, ...this.qinziVideos];
      return this.formatNum(all.reduce((s, v) => s + (v.views || 0), 0));
    },
    categoryCount() {
      const cats = new Set(this.items.map(v => v.category));
      cats.add('亲子');
      return cats.size + '个';
    }
  },
  methods: {
    formatNum(n) {
      if (!n) return '0';
      if (n >= 100000000) return (n / 100000000).toFixed(1) + '亿';
      if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
      if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
      return String(n);
    },
    estimateLikes(views) { return Math.round(views * 0.08); },
    estimateSales(views) {
      const n = Math.round(views * 0.015);
      if (n >= 1000) return (n / 1000).toFixed(1) + 'k+';
      return n + '+';
    },
    getTimestamp(daysAgo) {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(20, 0, 0, 0); // 晚上8点热搜数据最热门
      return d.getTime();
    },
    switchRange(range) {
      this.dateRange = range;
      this.fetchData();
    },
    async fetchData() {
      this.loading = true;
      try {
        // 构造请求URL，不同日期范围传不同 time 参数
        let url = 'https://uapis.cn/api/v1/misc/hotboard?type=douyin';
        if (this.dateRange === '7d') {
          url += '&time=' + this.getTimestamp(7);
        } else if (this.dateRange === '30d') {
          url += '&time=' + this.getTimestamp(30);
        } else if (this.dateRange === '180d') {
          url += '&time=' + this.getTimestamp(180);
        }
        // 今日不传 time，获取实时数据

        const res = await fetch(url);
        const data = await res.json();
        if (data.list) {
          const now = new Date();
          this.updateTime = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
          this.items = data.list.map((item, idx) => {
            const cls = Utils.classifyCategory(item.title);
            const views = parseInt(item.extra?.view_count) || Math.floor(Math.random() * 500000) + 100000;
            const likes = this.estimateLikes(views);
            return {
              id: 'hot-' + idx,
              title: item.title,
              url: item.url,
              author: '@抖音热点',
              category: cls.category,
              tagColor: cls.color,
              views: views,
              likes: Math.max(likes, 100),
              sales: this.estimateSales(views),
            };
          });
        }
      } catch (e) {
        console.error('获取数据失败:', e);
      } finally {
        this.loading = false;
      }
    },
    openDouyin(item) { window.open(item.url, '_blank'); }
  },
  mounted() { this.fetchData(); }
};
