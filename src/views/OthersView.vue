<template>
  <div class="others-content route-panel">
    <div class="others-card">
      <header class="others-header">
        <div>
          <p class="eyebrow">KAGARI'S ARCHIVE</p>
          <h1>其他资料</h1>
          <p class="others-summary">已收录 {{ resources.length }} 份资料，点击卡片在新标签页打开。</p>
        </div>
      </header>

      <div class="resource-list">
        <a
          v-for="item in resources"
          :key="item.name"
          class="resource-item"
          :href="resolveHref(item.url)"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div class="resource-main">
            <div class="resource-title-row">
              <h2>{{ item.name }}</h2>
              <span class="resource-tag">{{ item.tag }}</span>
            </div>
            <p class="resource-note">{{ item.note }}</p>
            <div class="resource-chips">
              <span v-for="chip in item.chips" :key="chip" class="resource-chip">{{ chip }}</span>
            </div>
          </div>
          <span class="resource-open">打开 ↗</span>
        </a>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'OthersView',
  data() {
    return {
      resources: [
        {
          name: '考研数学二 · 全题型解法、公式与思路精讲手册',
          url: '/materials/kaoyan_math2_review.html',
          tag: '考研数学',
          note: '高等数学 6 章 + 线性代数 5 章 + 考场高频避坑附录，KaTeX 公式排版，带章节锚点目录，适合按章查漏补缺。',
          chips: ['高等数学', '线性代数', '公式速查', '考场避坑'],
        },
        {
          name: '重邮 802《数据结构》终极三合一复习宝典',
          url: '/materials/802_ds_review_compendium.html',
          tag: '考研 802',
          note: '手册 + 交互实验室 + 292 空默写三合一：7 大模块、64 组核心考点（含 292 处高频挖空）、12 套严蔚敏 C 语言模板与 Top 20 致命避坑点。',
          chips: ['数据结构', '交互实验室', '默写自测', '算法模板'],
        },
      ],
    }
  },
  methods: {
    // 站内静态页需要拼上部署 base，外链原样返回
    resolveHref(url) {
      if (/^https?:\/\//i.test(url)) {
        return url
      }
      return `${import.meta.env.BASE_URL}${url.replace(/^\//, '')}`
    },
  },
}
</script>

<style scoped>
.others-content {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.others-card {
  width: min(1940px, 100%);
  height: min(1080px, calc(100vh - 138px));
  min-height: 0;
  padding: clamp(24px, 4vw, 48px);
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 28px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.1));
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  color: #f8fafc;
  overflow: hidden;
}

.others-header {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 28px;
}

.eyebrow {
  margin: 0 0 8px;
  color: rgba(253, 230, 138, 0.9);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.others-card h1,
.others-summary {
  margin: 0;
}

.others-card h1 {
  font-size: clamp(32px, 4vw, 44px);
}

.others-summary {
  margin-top: 10px;
  color: rgba(248, 250, 252, 0.68);
}

.resource-list {
  margin-top: 32px;
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 6px;
  scrollbar-color: rgba(196, 181, 253, 0.58) transparent;
  scrollbar-width: thin;
}

.resource-list::-webkit-scrollbar {
  width: 8px;
}

.resource-list::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(196, 181, 253, 0.5);
}

.resource-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 22px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 20px;
  background: rgba(15, 23, 42, 0.18);
  text-decoration: none;
  color: inherit;
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.resource-item:hover {
  transform: translateY(-2px);
  border-color: rgba(196, 181, 253, 0.46);
  background: rgba(255, 255, 255, 0.12);
}

.resource-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.resource-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.resource-title-row h2 {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  color: #fff;
}

.resource-tag {
  padding: 3px 10px;
  border-radius: 999px;
  color: rgba(221, 214, 254, 0.95);
  background: rgba(167, 139, 250, 0.16);
  font-size: 12px;
  white-space: nowrap;
}

.resource-note {
  margin: 0;
  color: rgba(248, 250, 252, 0.7);
  font-size: 14px;
  line-height: 1.65;
}

.resource-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 2px;
}

.resource-chip {
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(248, 250, 252, 0.72);
  font-size: 12px;
}

.resource-open {
  flex-shrink: 0;
  padding: 8px 14px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.resource-item:hover .resource-open {
  border-color: rgba(196, 181, 253, 0.7);
  background: rgba(167, 139, 250, 0.24);
  color: #fff;
}

@media (max-width: 720px) {
  .others-content {
    padding: 0;
  }

  .others-card {
    height: calc(100vh - 120px);
    border-radius: 22px;
  }

  .resource-item {
    flex-direction: column;
    align-items: flex-start;
    padding: 16px;
  }

  .resource-open {
    align-self: flex-start;
  }
}
</style>
