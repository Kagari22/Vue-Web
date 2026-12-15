<template>
  <div class="glass-panel-page route-panel">
    <div class="glass-panel">
      <header class="glass-panel-header">
        <div>
          <p class="glass-eyebrow">KAGARI'S TOOLBOX</p>
          <h1>常用链接</h1>
          <p class="glass-summary">已收录 {{ filteredLinks.length }} 个链接，收藏的项目会优先显示。</p>
        </div>

        <label class="search-box">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
          </svg>
          <input
            ref="searchInput"
            v-model.trim="keyword"
            type="search"
            placeholder="搜索名称、网址或说明"
            aria-label="搜索常用链接"
            @keydown.esc.stop="clearSearch"
          />
          <button
            v-if="keyword"
            class="search-clear"
            type="button"
            aria-label="清空搜索关键词"
            @click="clearSearch"
          >
            ×
          </button>
          <kbd v-else class="search-shortcut" title="按 / 或 Ctrl+K 快捷搜索">/</kbd>
        </label>
      </header>

      <div class="filter-bar" aria-label="链接筛选">
        <div class="category-list">
          <button
            v-for="category in categories"
            :key="category"
            class="filter-chip"
            :class="{ active: activeCategory === category }"
            type="button"
            @click="activeCategory = category"
          >
            <span>{{ category }}</span>
            <span class="chip-count">{{ categoryCounts[category] || 0 }}</span>
          </button>
        </div>

        <button
          class="favorites-filter"
          :class="{ active: favoritesOnly }"
          type="button"
          @click="favoritesOnly = !favoritesOnly"
        >
          <span aria-hidden="true">★</span>
          {{ favoritesOnly ? '仅看收藏中' : `收藏 ${favoriteIds.length}` }}
        </button>
      </div>

      <template v-if="paginatedLinks.length">
        <div class="link-list glass-scroll-list">
          <article v-for="link in paginatedLinks" :key="link.id" class="link-item">
            <button
              class="favorite-button"
              :class="{ active: isFavorite(link.id) }"
              type="button"
              :aria-label="isFavorite(link.id) ? `取消收藏 ${link.name}` : `收藏 ${link.name}`"
              :aria-pressed="isFavorite(link.id)"
              @click="toggleFavorite(link.id)"
            >
              {{ isFavorite(link.id) ? '★' : '☆' }}
            </button>
            <div class="link-main">
              <a class="link-name" :href="resolveHref(link.url)" target="_blank" rel="noopener noreferrer">
                <span>{{ link.name }}</span>
                <span v-if="isExternalUrl(link.url)" class="link-ext" aria-hidden="true">↗</span>
              </a>
              <div class="link-badges">
                <span class="link-category">{{ link.category }}</span>
                <span v-if="!isExternalUrl(link.url)" class="link-internal-badge">站内实验</span>
              </div>
            </div>
            <a class="link-url" :href="resolveHref(link.url)" target="_blank" rel="noopener noreferrer">
              {{ link.url }}
            </a>
            <span class="link-note">{{ link.note }}</span>
          </article>
        </div>
      </template>

      <div v-else class="empty-state">
        <span aria-hidden="true">⌕</span>
        <h2>没有找到匹配的链接</h2>
        <p>试试更换关键词或筛选条件。</p>
        <button type="button" @click="clearFilters">清除筛选</button>
      </div>

      <div v-if="totalPages > 1" class="pagination" aria-label="链接分页">
        <button class="pagination-button" type="button" :disabled="currentPage === 1" @click="currentPage -= 1">
          上一页
        </button>
        <button
          v-for="page in totalPages"
          :key="page"
          class="pagination-button page-number"
          :class="{ active: currentPage === page }"
          type="button"
          :aria-label="`第 ${page} 页`"
          :aria-current="currentPage === page ? 'page' : undefined"
          @click="currentPage = page"
        >
          {{ page }}
        </button>
        <button
          class="pagination-button"
          type="button"
          :disabled="currentPage === totalPages"
          @click="currentPage += 1"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { LINK_ITEMS } from '../data/links'
import { isExternalUrl, resolveHref } from '../utils/url'
import { readStorage, removeStorage, writeStorage } from '../utils/storage'

const FAVORITES_STORAGE_KEY = 'kagari-links-favorites'

export default {
  name: 'LinksView',
  data() {
    return {
      pageSize: 12,
      currentPage: 1,
      keyword: '',
      activeCategory: '全部',
      favoritesOnly: false,
      favoriteIds: [],
      linkItems: LINK_ITEMS,
    }
  },
  computed: {
    categories() {
      return ['全部', ...new Set(this.linkItems.map((link) => link.category))]
    },
    baseMatchedLinks() {
      const normalizedKeyword = this.keyword.toLowerCase()
      return this.linkItems
        .map((link, index) => ({ ...link, index }))
        .filter((link) => {
          const searchableText = `${link.name} ${link.url} ${link.note} ${link.category}`.toLowerCase()
          const matchesKeyword = !normalizedKeyword || searchableText.includes(normalizedKeyword)
          const matchesFavorite = !this.favoritesOnly || this.isFavorite(link.id)
          return matchesKeyword && matchesFavorite
        })
    },
    categoryCounts() {
      const counts = { 全部: this.baseMatchedLinks.length }
      for (const link of this.baseMatchedLinks) {
        counts[link.category] = (counts[link.category] || 0) + 1
      }
      return counts
    },
    filteredLinks() {
      return this.baseMatchedLinks
        .filter((link) => this.activeCategory === '全部' || link.category === this.activeCategory)
        .sort((left, right) => {
          const favoriteOrder = Number(this.isFavorite(right.id)) - Number(this.isFavorite(left.id))
          return favoriteOrder || left.index - right.index
        })
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredLinks.length / this.pageSize))
    },
    paginatedLinks() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredLinks.slice(start, start + this.pageSize)
    },
  },
  watch: {
    keyword() {
      this.currentPage = 1
    },
    activeCategory() {
      this.currentPage = 1
    },
    favoritesOnly() {
      this.currentPage = 1
    },
    totalPages(nextTotal) {
      if (this.currentPage > nextTotal) {
        this.currentPage = nextTotal
      }
    },
  },
  mounted() {
    this.loadFavorites()
    window.addEventListener('keydown', this.handleShortcutKeydown)
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.handleShortcutKeydown)
  },
  methods: {
    resolveHref,
    isExternalUrl,
    loadFavorites() {
      const saved = readStorage(FAVORITES_STORAGE_KEY, null)
      if (!Array.isArray(saved)) {
        if (saved !== null) {
          removeStorage(FAVORITES_STORAGE_KEY)
        }
        return
      }

      const validIdSet = new Set(this.linkItems.map((item) => item.id))
      const nameToIdMap = new Map(this.linkItems.map((item) => [item.name, item.id]))
      let migrated = false

      const normalized = []
      for (const entry of saved) {
        if (typeof entry !== 'string') {
          migrated = true
          continue
        }
        if (validIdSet.has(entry)) {
          if (!normalized.includes(entry)) {
            normalized.push(entry)
          }
        } else if (nameToIdMap.has(entry)) {
          // 兼容旧版本按链接名称存储的收藏数据，自动平滑迁移为稳定 id
          const mappedId = nameToIdMap.get(entry)
          migrated = true
          if (!normalized.includes(mappedId)) {
            normalized.push(mappedId)
          }
        }
      }

      this.favoriteIds = normalized
      if (migrated) {
        writeStorage(FAVORITES_STORAGE_KEY, normalized)
      }
    },
    isFavorite(id) {
      return this.favoriteIds.includes(id)
    },
    toggleFavorite(id) {
      this.favoriteIds = this.isFavorite(id)
        ? this.favoriteIds.filter((favoriteId) => favoriteId !== id)
        : [...this.favoriteIds, id]
      writeStorage(FAVORITES_STORAGE_KEY, this.favoriteIds)
    },
    clearSearch() {
      this.keyword = ''
      this.$refs.searchInput?.blur()
    },
    clearFilters() {
      this.keyword = ''
      this.activeCategory = '全部'
      this.favoritesOnly = false
    },
    handleShortcutKeydown(event) {
      const target = event.target
      const isEditing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        this.$refs.searchInput?.focus()
        this.$refs.searchInput?.select()
        return
      }

      if (event.key === '/' && !isEditing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        this.$refs.searchInput?.focus()
      }
    },
  },
}
</script>

<style scoped>
.search-box {
  width: min(360px, 100%);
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

.search-shortcut {
  flex-shrink: 0;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: rgba(248, 250, 252, 0.65);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.filter-bar {
  margin-top: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.filter-chip,
.favorites-filter,
.favorite-button,
.empty-state button,
.pagination-button {
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: rgba(248, 250, 252, 0.9);
  background: rgba(255, 255, 255, 0.08);
  font: inherit;
  cursor: pointer;
  transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.filter-chip,
.favorites-filter {
  min-height: 36px;
  padding: 0 13px;
  border-radius: 999px;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.chip-count {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.28);
  color: rgba(248, 250, 252, 0.78);
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.filter-chip.active .chip-count {
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
}

.filter-chip:hover,
.filter-chip.active,
.favorites-filter:hover,
.favorites-filter.active {
  border-color: rgba(196, 181, 253, 0.74);
  background: rgba(167, 139, 250, 0.2);
}

.favorites-filter {
  flex-shrink: 0;
}

.favorites-filter span {
  color: #fde68a;
}

.link-list {
  margin-top: 22px;
  gap: 10px;
}

.link-item {
  display: grid;
  grid-template-columns: 34px minmax(175px, 0.95fr) minmax(240px, 1.55fr) minmax(180px, 1.2fr);
  align-items: center;
  gap: 16px;
  min-height: 72px;
  padding: 12px 16px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 17px;
  background: rgba(15, 23, 42, 0.18);
  transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.link-item:hover {
  transform: translateY(-2px);
  border-color: rgba(196, 181, 253, 0.46);
  background: rgba(255, 255, 255, 0.12);
}

.favorite-button {
  width: 32px;
  height: 32px;
  padding: 0;
  border-color: transparent;
  border-radius: 10px;
  color: rgba(248, 250, 252, 0.54);
  background: transparent;
  font-size: 22px;
  line-height: 1;
}

.favorite-button:hover,
.favorite-button.active {
  color: #fde68a;
  background: rgba(253, 230, 138, 0.12);
}

.favorite-button.active {
  border-color: rgba(253, 230, 138, 0.28);
}

.link-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.link-name {
  max-width: 100%;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #fff;
  font-size: 17px;
  font-weight: 700;
  text-decoration: none;
}

.link-name > span:first-child,
.link-url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-ext {
  flex-shrink: 0;
  font-size: 12px;
  opacity: 0.58;
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.link-name:hover .link-ext {
  opacity: 1;
  transform: translate(1px, -1px);
}

.link-name:hover,
.link-url:hover {
  color: #c4b5fd;
}

.link-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.link-category {
  padding: 2px 8px;
  border-radius: 999px;
  color: rgba(221, 214, 254, 0.95);
  background: rgba(167, 139, 250, 0.16);
  font-size: 12px;
}

.link-internal-badge {
  padding: 2px 8px;
  border-radius: 999px;
  color: #a7f3d0;
  background: rgba(16, 185, 129, 0.2);
  border: 1px solid rgba(110, 231, 183, 0.28);
  font-size: 11px;
}

.link-url,
.link-note {
  min-width: 0;
  color: rgba(248, 250, 252, 0.72);
  font-size: 14px;
}

.link-url {
  text-decoration: none;
}

.link-note {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
}

.pagination {
  margin-top: auto;
  padding-top: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
}

.pagination-button {
  min-width: 44px;
  min-height: 38px;
  padding: 0 14px;
  border-radius: 10px;
}

.pagination-button:hover:not(:disabled),
.pagination-button.active {
  border-color: rgba(196, 181, 253, 0.7);
  background: rgba(167, 139, 250, 0.24);
}

.pagination-button:disabled {
  cursor: not-allowed;
  opacity: 0.38;
}

@media (max-width: 900px) {
  .glass-panel-header,
  .filter-bar {
    align-items: stretch;
    flex-direction: column;
  }

  .search-box {
    width: 100%;
  }

  .favorites-filter {
    align-self: flex-start;
  }

  .link-item {
    grid-template-columns: 34px minmax(0, 1fr) minmax(0, 1.35fr);
  }

  .link-note {
    grid-column: 2 / -1;
    white-space: normal;
  }
}

@media (max-width: 620px) {
  .link-item {
    grid-template-columns: 34px minmax(0, 1fr);
    gap: 8px 12px;
  }

  .link-main,
  .link-url,
  .link-note {
    grid-column: 2;
  }

  .link-url,
  .link-note {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .favorite-button {
    grid-row: 1 / span 3;
  }
}
</style>
