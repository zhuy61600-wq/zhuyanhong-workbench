// AIAssistant - AI 助手（支持 DeepSeek / 各模型）
const AIAssistant = {
  template: `
    <div>
      <div class="page-header">
        <h1>🤖 AI 助手</h1>
        <div class="subtitle">智能分析带货趋势 · 支持 DeepSeek / GPT / 通义千问</div>
      </div>

      <!-- 快捷操作 -->
      <div class="category-bar" style="margin-bottom:16px;">
        <button class="cat-btn" @click="quickAnalyze('hot')" :disabled="loading">
          🔥 总结今日热点
        </button>
        <button class="cat-btn" @click="quickAnalyze('qinzi')" :disabled="loading">
          👶 亲子选品建议
        </button>
        <button class="cat-btn" @click="quickAnalyze('plan')" :disabled="loading">
          📋 今日带货计划
        </button>
      </div>

      <!-- 聊天区 -->
      <div class="ai-layout">
        <div class="ai-messages" ref="msgContainer">
          <div class="empty-state" v-if="!messages.length">
            开始对话，或点上方快捷按钮<br>AI 帮你分析带货趋势
          </div>
          <div v-for="(msg, idx) in messages" :key="idx"
            class="ai-message" :class="msg.role">
            <div class="ai-avatar">
              <i :data-lucide="msg.role === 'user' ? 'user' : 'bot'"></i>
            </div>
            <div class="ai-bubble" v-html="renderMessage(msg.content)"></div>
          </div>
          <div v-if="loading" class="ai-message assistant">
            <div class="ai-avatar"><i data-lucide="bot"></i></div>
            <div class="ai-bubble" style="color:var(--text-tertiary);">思考中...</div>
          </div>
        </div>

        <div class="ai-input-area">
          <textarea class="input-field"
            v-model="input"
            placeholder="输入消息，Enter 发送"
            @keydown.enter.exact.prevent="send"
            :disabled="loading"
            rows="2"
          ></textarea>
          <button class="btn btn-primary" @click="send" :disabled="loading || !input.trim()">
            <i data-lucide="send"></i>
          </button>
          <button class="btn btn-sm" @click="clearChat" :disabled="!messages.length">
            <i data-lucide="trash-2"></i>
          </button>
        </div>

        <!-- 设置 -->
        <div class="ai-settings">
          <label>
            API Key
            <input class="input-field" type="password" v-model="apiKey" @input="saveSettings" placeholder="sk-..." />
          </label>
          <label>
            模型
            <select class="input-field" v-model="model" @change="saveSettings">
              <option value="deepseek-chat">DeepSeek V3</option>
              <option value="deepseek-reasoner">DeepSeek R1</option>
              <option value="gpt-4o">GPT-4o</option>
              <option value="gpt-4o-mini">GPT-4o-mini</option>
              <option value="glm-4">GLM-4</option>
              <option value="qwen-plus">通义千问 Plus</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  `,
  props: [],
  data() {
    const saved = Store.getAiSettings();
    return {
      messages: Store.getAiMessages(),
      input: '',
      loading: false,
      apiKey: saved.apiKey || '',
      model: saved.model || 'deepseek-chat',
    };
  },
  methods: {
    renderMessage(content) {
      if (!content) return '';
      const e = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      return e(content)
        .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
    },
    saveSettings() {
      Store.saveAiSettings({ apiKey: this.apiKey, model: this.model });
    },
    addMessage(role, content) {
      this.messages = Store.addAiMessage({ role, content });
      this.$nextTick(() => this.scrollToBottom());
    },
    scrollToBottom() {
      const el = this.$refs.msgContainer;
      if (el) this.$nextTick(() => { el.scrollTop = el.scrollHeight; });
    },
    clearChat() {
      if (!confirm('清空所有对话？')) return;
      this.messages = Store.clearAiMessages();
    },
    async send() {
      const text = this.input.trim();
      if (!text || this.loading) return;
      this.input = '';
      this.addMessage('user', text);
      await this.callAI(text);
    },
    async quickAnalyze(type) {
      if (this.loading) return;
      let prompt = '';
      if (type === 'hot') {
        prompt = '请总结今天的抖音热门话题趋势，从带货角度分析哪些话题适合选品，给出建议。';
      } else if (type === 'qinzi') {
        prompt = '我是一名亲子带货主播，请给我今天的亲子品类选品建议，包括适合推荐的产品类型和内容方向。';
      } else if (type === 'plan') {
        prompt = '请帮我规划今天的带货直播/短视频发布计划，包括时间安排、内容方向和互动建议。';
      }
      this.addMessage('user', '⚡ ' + ['🔥总结今日热点','👶亲子选品建议','📋今日带货计划'][['hot','qinzi','plan'].indexOf(type)]);
      await this.callAI(prompt);
    },
    async callAI(userMessage) {
      if (!this.apiKey) {
        this.addMessage('assistant', '⚠️ 请先在下方设置 API Key。\n\n支持 DeepSeek（deepseek.com）、OpenAI、GLM、通义千问等。');
        return;
      }
      this.loading = true;
      try {
        // 构建消息列表
        const msgList = this.messages.slice(-20).map(m => ({ role: m.role, content: m.content }));
        // 把快捷指令转成友好提示
        const systemMsg = { role: 'system', content: '你是一个专业的抖音带货助手，擅长分析热点趋势、提供选品建议和内容创意。回答简洁实用，用中文。' };

        // 获取 API base URL
        let baseUrl = 'https://api.deepseek.com/v1';
        if (this.model.startsWith('gpt')) baseUrl = 'https://api.openai.com/v1';
        else if (this.model.startsWith('glm')) baseUrl = 'https://open.bigmodel.cn/api/paas/v4';
        else if (this.model.startsWith('qwen')) baseUrl = 'https://dashscope.aliyuncs.com/compatible-mode/v1';

        const res = await fetch(baseUrl + '/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + this.apiKey,
          },
          body: JSON.stringify({
            model: this.model,
            messages: [systemMsg, ...msgList],
            stream: false,
            temperature: 0.7,
            max_tokens: 2000,
          })
        });

        if (!res.ok) {
          const err = await res.text().catch(() => '');
          throw new Error('HTTP ' + res.status + (err ? ': ' + err.slice(0, 100) : ''));
        }

        const data = await res.json();
        const reply = data.choices?.[0]?.message?.content || '未收到回复';
        this.addMessage('assistant', reply);
      } catch (e) {
        this.addMessage('assistant', '❌ 请求出错：' + e.message);
      } finally {
        this.loading = false;
      }
    }
  },
  mounted() { this.scrollToBottom(); },
  updated() { lucide.createIcons(); }
};
