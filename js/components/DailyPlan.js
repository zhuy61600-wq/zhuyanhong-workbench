// DailyPlan - 每日计划
const DailyPlan = {
  template: `
    <div>
      <div class="page-header">
        <h1>📋 每日计划</h1>
        <div class="date-tag">{{ Utils.todayCN() }}</div>
      </div>

      <div class="card" style="margin-bottom: 16px;">
        <div class="daily-form">
          <input class="input-field" v-model="newTask" placeholder="今天要做什么..." @keyup.enter="add" />
          <button class="btn btn-primary btn-sm" @click="add">添加</button>
        </div>
      </div>

      <div class="plan-list" v-if="sortedTasks.length">
        <div v-for="task in sortedTasks" :key="task.id"
          class="plan-item" :class="{ done: task.done }">
          <button class="plan-check" :class="{ checked: task.done }" @click="$emit('toggle', task.id)"></button>
          <div class="plan-info">
            <div class="plan-title">{{ task.title }}</div>
            <div class="plan-tags" v-if="task.tags">
              <span class="tag tag-green" v-for="t in task.tags" :key="t">{{ t }}</span>
            </div>
          </div>
          <button class="btn btn-sm btn-danger" @click="confirmDel(task.id)">删除</button>
        </div>
      </div>
      <div class="empty-state" v-else>
        <div style="font-size: 40px; margin-bottom: 8px;">📝</div>
        今天还没有计划，添加一条吧
      </div>
    </div>
  `,
  props: ['tasks'],
  emits: ['add', 'toggle', 'delete'],
  data() { return { newTask: '' }; },
  computed: {
    sortedTasks() {
      return [...this.tasks].sort((a, b) => (a.done === b.done ? 0 : a.done ? 1 : -1));
    }
  },
  methods: {
    add() {
      const title = this.newTask.trim();
      if (!title) return;
      this.$emit('add', { id: Utils.id(), title, done: false, tags: ['带货'], createdAt: new Date().toISOString() });
      this.newTask = '';
    },
    confirmDel(id) { if (confirm('删除此任务？')) this.$emit('delete', id); }
  }
};
