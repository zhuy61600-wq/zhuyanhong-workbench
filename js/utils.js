// 工具函数
const Utils = {
  id() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  },
  today() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },
  todayCN() {
    const d = new Date();
    const weekdays = ['日','一','二','三','四','五','六'];
    return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 星期${weekdays[d.getDay()]}`;
  },
  formatDate(dateStr) {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  },
  timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return '刚刚';
    if (mins < 60) return `${mins}分钟前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}小时前`;
    return this.formatDate(dateStr);
  },
  weekRange() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const monday = new Date(now);
    monday.setDate(now.getDate() - diff);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const fmt = (d) => `${d.getMonth()+1}/${d.getDate()}`;
    return `${fmt(monday)} - ${fmt(sunday)}`;
  },

  // 热点分类（亲子优先）
  classifyCategory(title) {
    // 亲子类 - 优先匹配
    if (/亲子|育儿|宝宝|孩子|儿童|玩具|宝妈|奶爸|母婴|奶粉|童装|早教|幼儿园|上学|家长|妈妈|小孩|动画|卡通|绘本|文具|暑假|寒假|作业|家庭教育/.test(title)) {
      return { category: '亲子', color: 'orange' };
    }
    if (/穿搭|美甲|时尚|妆容|发型|搭配|裙子|鞋子|包包/.test(title)) return { category: '穿搭美妆', color: 'orange' };
    if (/美妆|护肤|化妆|口红|面膜|水乳/.test(title)) return { category: '美妆护肤', color: 'red' };
    if (/美食|外卖|零食|早餐|便当|火锅|奶茶|麻辣烫/.test(title)) return { category: '美食', color: 'green' };
    if (/宠物|猫|狗|养宠/.test(title)) return { category: '宠物', color: 'blue' };
    if (/健身|运动|减肥|瑜伽|跑步/.test(title)) return { category: '健身', color: 'green' };
    if (/家居|装修|家电|收纳|装饰/.test(title)) return { category: '家居', color: 'blue' };
    if (/旅行|旅游|景点|酒店/.test(title)) return { category: '旅行', color: 'blue' };
    if (/数码|手机|电脑|耳机|相机|充电/.test(title)) return { category: '数码', color: 'green' };
    if (/汽车|电车|新能源|宝马|奔驰/.test(title)) return { category: '汽车', color: 'orange' };
    if (/音乐|歌曲|演唱会|歌手/.test(title)) return { category: '音乐', color: 'red' };
    if (/高考|录取|学校|大学|教育/.test(title)) return { category: '教育', color: 'blue' };
    if (/明星|演员|综艺|电影|导演/.test(title)) return { category: '娱乐', color: 'red' };
    if (/体育|比赛|足球|篮球|奥运|世界杯/.test(title)) return { category: '体育', color: 'green' };
    return { category: '热点', color: 'green' };
  },

  // 纯分类名（部分组件只需要名字）
  classify(title) {
    return this.classifyCategory(title).category;
  }
};
