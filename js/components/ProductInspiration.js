// ProductInspiration - 选品灵感（亲子推荐 + 抖音实时热点）
const ProductInspiration = {
  template: `
    <div>
      <div class="page-header">
        <h1>💡 选品每日灵感</h1>
        <div class="subtitle">亲子推荐 · 实时同步抖音热搜 {{ updateTime }}</div>
      </div>

      <!-- 分类过滤 -->
      <div class="category-bar">
        <button class="cat-btn" :class="{ active: c === currentCat }"
          v-for="c in allCategories" :key="c" @click="currentCat = c">{{ c }}</button>
        <button class="cat-btn" @click="refresh" :disabled="loading" style="margin-left:auto;">
          {{ loading ? '更新中...' : '🔄 刷新' }}
        </button>
      </div>

      <!-- 加载状态 -->
      <div class="empty-state" v-if="loading" style="padding:60px 0;">
        <div style="font-size:36px;margin-bottom:12px;">⏳</div>
        正在同步抖音热搜...
      </div>

      <template v-else>
        <!-- ===== 亲子推荐（常驻） ===== -->
        <div class="video-section" v-if="showQinzi">
          <div class="video-section-title">
            🎯 亲子带货推荐
            <span class="tag tag-orange" style="margin-left:8px;">今日精选</span>
          </div>
          <div class="inspiration-grid">
            <div v-for="(item, idx) in qinziPicks" :key="'qz'+idx"
              class="inspiration-card"
              @click="openUrl(item.url)"
              style="cursor:pointer; border-left-color: var(--warning);">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                <div class="inspiration-num" style="background:var(--tag-orange);color:var(--tag-orange-text);">{{ idx + 1 }}</div>
                <span style="font-size:11px;color:var(--text-tertiary);">👶 亲子爆品方向</span>
              </div>
              <div class="inspiration-title">{{ item.title }}</div>
              <div class="inspiration-desc">{{ item.desc }}</div>
              <div class="inspiration-tags">
                <span class="tag tag-orange">亲子</span>
                <span class="tag tag-green">{{ item.tag }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== 实时热搜 ===== -->
        <div class="video-section" v-if="showHot">
          <div class="video-section-title">📡 抖音实时热搜</div>
          <div class="inspiration-grid">
            <div v-for="(item, idx) in displayItems" :key="item.url"
              class="inspiration-card"
              @click="openDouyin(item)"
              style="cursor:pointer;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                <div class="inspiration-num">{{ idx + 1 }}</div>
                <span style="font-size:11px;color:var(--text-tertiary);">热度 {{ formatHot(item.hotValue) }}</span>
              </div>
              <div class="inspiration-title">{{ item.title }}</div>
              <div class="inspiration-desc">{{ item.desc }}</div>
              <div class="inspiration-tags">
                <span class="tag" :class="'tag-' + item.tagColor">{{ item.category }}</span>
                <span v-if="item.category === '亲子'" class="tag tag-orange">⭐ 亲子相关</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 无数据 -->
        <div class="empty-state" v-if="!showQinzi && !showHot">
          <div style="font-size:36px;margin-bottom:12px;">📡</div>
          暂无数据，点击刷新重试
        </div>
      </template>

      <div style="margin-top:16px;font-size:11px;color:var(--text-tertiary);text-align:center;">
        亲子推荐为固定选题 · 热搜来自抖音实时 · 点击卡片跳转搜索
      </div>
    </div>
  `,
  props: [],
  data() {
    return {
      items: [],
      currentCat: '全部',
      loading: false,
      updateTime: '',
      // 亲子常驻推荐（亲子带货精选）
      qinziPicks: [
        { title: '儿童益智积木 早教启蒙', desc: 'STEM教育理念积木玩具，培养逻辑思维和创造力，3-8岁适用', url: 'https://www.douyin.com/search/%E5%84%BF%E7%AB%A5%E7%9B%8A%E6%99%BA%E7%A7%AF%E6%9C%A8?type=general', tag: '益智玩具' },
        { title: '宝宝安全座椅 出行必备', desc: '儿童安全座椅新国标推荐，0-12岁全阶段适用，家庭出行刚需', url: 'https://www.douyin.com/search/%E5%AE%9D%E5%AE%9D%E5%AE%89%E5%85%A8%E5%BA%A7%E6%A4%85?type=general', tag: '出行' },
        { title: '亲子绘本阅读 培养习惯', desc: '0-6岁亲子共读绘本推荐，培养阅读兴趣和语言表达能力', url: 'https://www.douyin.com/search/%E4%BA%B2%E5%AD%90%E7%BB%98%E6%9C%AC%E6%8E%A8%E8%8D%90?type=general', tag: '早教' },
        { title: '儿童保温水杯 四季通用', desc: '316不锈钢内胆，吸管+直饮两用，卡通造型让孩子爱上喝水', url: 'https://www.douyin.com/search/%E5%84%BF%E7%AB%A5%E4%BF%9D%E6%B8%A9%E6%9D%AF?type=general', tag: '日用' },
        { title: '宝妈秋冬童装 高性价比', desc: '纯棉面料、A类标准、可爱卡通造型，亲子装搭配推荐', url: 'https://www.douyin.com/search/%E5%AE%9D%E5%AE%9D%E7%A7%8B%E5%86%AC%E7%AB%A5%E8%A3%85?type=general', tag: '童装' },
        { title: '儿童学习桌椅 护眼护脊', desc: '可升降学习桌+护眼台灯，培养正确坐姿，开学季热卖', url: 'https://www.douyin.com/search/%E5%84%BF%E7%AB%A5%E5%AD%A6%E4%B9%A0%E6%A1%8C?type=general', tag: '学习' },
      ]
    };
  },
  computed: {
    // 筛选后显示的分类列表（亲子 + 热搜分类）
    allCategories() {
      const hotCats = this.items.map(i => i.category);
      return ['全部', '亲子', ...new Set(hotCats)];
    },
    showQinzi() {
      return this.currentCat === '全部' || this.currentCat === '亲子';
    },
    filteredItems() {
      if (this.currentCat === '全部') return this.items;
      return this.items.filter(i => i.category === this.currentCat);
    },
    showHot() {
      return this.filteredItems.length > 0;
    },
    displayItems() {
      return this.filteredItems;
    }
  },
  methods: {
    formatHot(v) {
      const n = parseInt(v);
      if (!n) return '';
      if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
      if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
      return String(n);
    },
    generateDesc(title) {
      return '抖音热门话题 · 适合作为带货内容选题方向';
    },
    openUrl(url) {
      window.open(url, '_blank');
    },
    async fetchData() {
      this.loading = true;
      try {
        const res = await fetch('https://uapis.cn/api/v1/misc/hotboard?type=douyin');
        const data = await res.json();
        if (data.list) {
          const now = new Date();
          this.updateTime = '· ' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0');
          this.items = data.list.map(item => {
            const cls = Utils.classifyCategory(item.title);
            return {
              title: item.title,
              url: item.url,
              hotValue: item.hot_value,
              category: cls.category,
              tagColor: cls.color,
              desc: this.generateDesc(item.title)
            };
          });
        }
      } catch (e) {
        console.error('获取抖音热搜失败:', e);
        this.items = [];
      } finally {
        this.loading = false;
      }
    },
    refresh() { this.fetchData(); },
    openDouyin(item) { window.open(item.url, '_blank'); }
  },
  mounted() { this.fetchData(); }
};
