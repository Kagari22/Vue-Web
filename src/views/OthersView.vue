<template>
  <div class="glass-panel-page route-panel">
    <div class="glass-panel">
      <header class="glass-panel-header">
        <div>
          <p class="glass-eyebrow">KAGARI'S ARCHIVE</p>
          <h1>其他资料</h1>
          <p class="glass-summary">已收录 {{ filteredResources.length }} 份资料，点击卡片在新标签页打开。</p>
        </div>

        <label class="search-box">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
          </svg>
          <input
            v-model.trim="keyword"
            type="search"
            placeholder="搜索资料标题、标签或内容"
            aria-label="搜索其他资料"
            @keydown.esc.stop="keyword = ''"
          />
          <button
            v-if="keyword"
            class="search-clear"
            type="button"
            aria-label="清空搜索关键词"
            @click="keyword = ''"
          >
            ×
          </button>
        </label>
      </header>

      <div v-if="filteredResources.length" class="resource-list glass-scroll-list">
        <a
          v-for="item in filteredResources"
          :key="item.id"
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

      <div v-else class="empty-state">
        <span aria-hidden="true">⌕</span>
        <h2>没有找到匹配的资料</h2>
        <p>试试更换关键词。</p>
        <button type="button" @click="keyword = ''">清除搜索</button>
      </div>
    </div>
  </div>
</template>

<script>
import { RESOURCE_ITEMS } from '../data/resources'
import { resolveHref } from '../utils/url'

export default {
  name: 'OthersView',
  data() {
    return {
      keyword: '',
      resources: RESOURCE_ITEMS,
    }
  },
  computed: {
    filteredResources() {
      const normalized = this.keyword.toLowerCase()
      if (!normalized) {
        return this.resources
      }
      return this.resources.filter((item) => {
        const text = `${item.name} ${item.tag} ${item.note} ${item.chips.join(' ')}`.toLowerCase()
        return text.includes(normalized)
      })
    },
  },
  methods: {
    resolveHref,
  },
}
</script>

<style scoped>
.search-box {
  width: min(340px, 100%);
  min-height: 48px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 15px;
  background: rgba(15, 23, 42, 0.24);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.search-box:focus-within {
  border-color: rgba(196, 181, 253, 0.8);
  background: rgba(15, 23, 42, 0.42);
  box-shadow: 0 0 0 4px rgba(196, 181, 253, 0.12);
}

.search-box svg {
  width: 19px;
  height: 19px;
  flex-shrink: 0;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  color: rgba(248, 250, 252, 0.7);
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  color: #f8fafc;
  background: transparent;
  font: inherit;
}

.search-box input::placeholder {
  color: rgba(248, 250, 252, 0.5);
}

.search-box input::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}

.search-clear {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  color: rgba(248, 250, 252, 0.85);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.16s ease, color 0.16s ease;
}

.search-clear:hover {
  background: rgba(196, 181, 253, 0.28);
  color: #fff;
}

.resource-list {
  margin-top: 28px;
  gap: 14px;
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
  color: rgba(248, 250, 252, 0.72);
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

.empty-state {
  flex: 1;
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: rgba(248, 250, 252, 0.72);
  text-align: center;
}

.empty-state > span {
  margin-bottom: 12px;
  color: rgba(196, 181, 253, 0.8);
  font-size: 54px;
}

.empty-state h2,
.empty-state p {
  margin: 0;
}

.empty-state h2 {
  color: #fff;
  font-size: 22px;
}

.empty-state p {
  margin-top: 8px;
}

.empty-state button {
  margin-top: 20px;
  min-height: 38px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(248, 250, 252, 0.9);
  background: rgba(255, 255, 255, 0.08);
  font: inherit;
  cursor: pointer;
}

@media (max-width: 768px) {
  .glass-panel-header {
    align-items: stretch;
    flex-direction: column;
  }

  .search-box {
    width: 100%;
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
