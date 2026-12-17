<template>
  <div :class="['page-shell', { 'dark-mode': darkMode }]">
    <CursorTrail :enabled="trailEnabled" />
    <SakuraRain :enabled="sakuraEnabled" />

    <nav class="navbar">
      <ul class="nav-links" :class="{ 'nav-links-locked': routeLocked }">
        <li v-for="item in navItems" :key="item.path">
          <a
            :href="item.href"
            :class="{ active: $route.path === item.path }"
            :aria-current="$route.path === item.path ? 'page' : undefined"
            @click.prevent="handleNavClick(item.path)"
          >
            {{ item.label }}
          </a>
        </li>
      </ul>
    </nav>

    <main class="app-bg">
      <div class="bg-layer bg-layer-sharp"></div>
      <div :class="['bg-layer', 'bg-layer-dark', { active: darkMode }]"></div>
      <div :class="['bg-layer', 'bg-layer-blur', { active: glassEnabled }]"></div>
      <div class="bg-shade"></div>

      <section class="overlay">
        <div class="route-stage">
          <router-view v-slot="{ Component, route }">
            <transition
              name="route-fade"
              mode="out-in"
              @after-enter="unlockRoute"
              @enter-cancelled="unlockRoute"
            >
              <component :is="Component" :key="route.fullPath" />
            </transition>
          </router-view>
        </div>
      </section>
    </main>

    <div
      v-if="liquidActive"
      class="theme-liquid"
      :class="{
        'theme-liquid-active': liquidActive,
        'theme-liquid-to-dark': liquidTargetDark,
      }"
      :style="liquidOriginStyle"
      aria-hidden="true"
    >
      <span class="theme-liquid-glow"></span>
      <span class="theme-liquid-ripple theme-liquid-ripple-one"></span>
      <span class="theme-liquid-ripple theme-liquid-ripple-two"></span>
    </div>

    <div ref="toolDock" class="tool-dock">
      <button
        class="tool-toggle"
        type="button"
        :aria-expanded="toolsOpen"
        aria-controls="kagari-tool-panel"
        aria-label="切换工具栏"
        @click="toolsOpen = !toolsOpen"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <transition name="tool-panel">
        <section v-if="toolsOpen" id="kagari-tool-panel" class="tool-panel" aria-label="界面外观控制">
          <button class="tool-item" type="button" @click="togglePreference('trailEnabled')">
            <span>拖尾效果</span>
            <strong :class="{ 'is-off': !trailEnabled }">{{ trailEnabled ? '开启' : '关闭' }}</strong>
          </button>
          <button class="tool-item" type="button" @click="togglePreference('sakuraEnabled')">
            <span>樱花飘落</span>
            <strong :class="{ 'is-off': !sakuraEnabled }">{{ sakuraEnabled ? '开启' : '关闭' }}</strong>
          </button>
          <button class="tool-item" type="button" @click="togglePreference('glassEnabled')">
            <span>背景毛玻璃</span>
            <strong :class="{ 'is-off': !glassEnabled }">{{ glassEnabled ? '开启' : '关闭' }}</strong>
          </button>
          <button class="tool-item" type="button" @click="toggleDarkMode($event)">
            <span>深色模式</span>
            <strong :class="{ 'is-off': !darkMode }">{{ darkMode ? '开启' : '关闭' }}</strong>
          </button>
        </section>
      </transition>
    </div>

    <transition name="update-toast">
      <div v-if="updateAvailable" class="update-toast" role="status" aria-live="polite">
        <span>发现新版本</span>
        <button type="button" @click="reloadForUpdate">立即刷新</button>
        <button class="update-toast-close" type="button" aria-label="关闭更新提示" @click="updateAvailable = false">
          ×
        </button>
      </div>
    </transition>
  </div>
</template>

<script>
import CursorTrail from './components/CursorTrail.vue'
import SakuraRain from './components/SakuraRain.vue'
import wallpaperLight from './assets/images/wallpaper-light.webp'
import wallpaperDark from './assets/images/wallpaper-dark.webp'
import { readStorage, writeStorage } from './utils/storage'
import { applyPendingUpdate, hasPendingUpdate, onUpdateAvailable } from './utils/versionCheck'
import './assets/home.css'

const UI_PREFS_STORAGE_KEY = 'kagari-ui-preferences'

function loadInitialPreferences() {
  const saved = readStorage(UI_PREFS_STORAGE_KEY, null)

  if (saved && typeof saved === 'object') {
    return {
      trailEnabled: typeof saved.trailEnabled === 'boolean' ? saved.trailEnabled : true,
      sakuraEnabled: typeof saved.sakuraEnabled === 'boolean' ? saved.sakuraEnabled : true,
      glassEnabled: typeof saved.glassEnabled === 'boolean' ? saved.glassEnabled : true,
      darkMode: typeof saved.darkMode === 'boolean' ? saved.darkMode : false,
    }
  }

  return {
    trailEnabled: true,
    sakuraEnabled: true,
    glassEnabled: true,
    darkMode: false,
  }
}

export default {
  name: 'App',
  components: {
    CursorTrail,
    SakuraRain,
  },
  data() {
    const baseUrl = import.meta.env.BASE_URL
    const prefs = loadInitialPreferences()
    return {
      baseUrl,
      navItems: [
        { path: '/', href: baseUrl, label: '首页' },
        { path: '/links', href: `${baseUrl}links`, label: '常用链接' },
        { path: '/others', href: `${baseUrl}others`, label: '其他资料' },
      ],
      toolsOpen: false,
      trailEnabled: prefs.trailEnabled,
      sakuraEnabled: prefs.sakuraEnabled,
      glassEnabled: prefs.glassEnabled,
      darkMode: prefs.darkMode,
      liquidActive: false,
      liquidTargetDark: false,
      liquidX: '50vw',
      liquidY: '50vh',
      themeModeTimer: null,
      liquidCleanupTimer: null,
      routeLocked: false,
      routeLockFallbackTimer: null,
      updateAvailable: false,
      unsubscribeUpdate: null,
    }
  },
  computed: {
    liquidOriginStyle() {
      return {
        '--liquid-x': this.liquidX,
        '--liquid-y': this.liquidY,
      }
    },
  },
  mounted() {
    this.syncDocumentThemeClass()
    this.preloadWallpapers()
    this.unsubscribeUpdate = onUpdateAvailable(() => {
      this.updateAvailable = true
    })
    document.addEventListener('pointerdown', this.handleOutsidePointerDown)
    document.addEventListener('keydown', this.handleGlobalKeydown)
  },
  beforeUnmount() {
    this.unsubscribeUpdate?.()
    document.removeEventListener('pointerdown', this.handleOutsidePointerDown)
    document.removeEventListener('keydown', this.handleGlobalKeydown)
    this.clearRouteFallbackTimer()
    if (this.themeModeTimer) {
      clearTimeout(this.themeModeTimer)
    }
    if (this.liquidCleanupTimer) {
      clearTimeout(this.liquidCleanupTimer)
    }
  },
  methods: {
    preloadWallpapers() {
      ;[wallpaperLight, wallpaperDark].forEach((src) => {
        const img = new Image()
        img.decoding = 'async'
        img.src = src
      })
    },
    syncDocumentThemeClass() {
      document.documentElement.classList.toggle('init-dark', this.darkMode)
    },
    reloadForUpdate() {
      applyPendingUpdate()
    },
    persistPreferences() {
      this.syncDocumentThemeClass()
      writeStorage(UI_PREFS_STORAGE_KEY, {
        trailEnabled: this.trailEnabled,
        sakuraEnabled: this.sakuraEnabled,
        glassEnabled: this.glassEnabled,
        darkMode: this.darkMode,
      })
    },
    togglePreference(key) {
      this[key] = !this[key]
      this.persistPreferences()
    },
    handleOutsidePointerDown(event) {
      if (!this.toolsOpen) {
        return
      }
      const dock = this.$refs.toolDock
      if (dock && !dock.contains(event.target)) {
        this.toolsOpen = false
      }
    },
    handleGlobalKeydown(event) {
      if (event.key === 'Escape' && this.toolsOpen) {
        this.toolsOpen = false
      }
    },
    toggleDarkMode(event) {
      if (this.liquidActive) {
        return
      }

      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (prefersReducedMotion) {
        this.darkMode = !this.darkMode
        this.persistPreferences()
        return
      }

      const target = event.currentTarget
      const { left, top, width, height } = target.getBoundingClientRect()
      this.liquidX = `${left + width / 2}px`
      this.liquidY = `${top + height / 2}px`
      this.liquidTargetDark = !this.darkMode
      this.liquidActive = true

      this.themeModeTimer = setTimeout(() => {
        this.darkMode = this.liquidTargetDark
        this.persistPreferences()
        this.themeModeTimer = null
      }, 780)

      this.liquidCleanupTimer = setTimeout(() => {
        this.liquidActive = false
        this.liquidCleanupTimer = null
      }, 1260)
    },
    clearRouteFallbackTimer() {
      if (this.routeLockFallbackTimer) {
        clearTimeout(this.routeLockFallbackTimer)
        this.routeLockFallbackTimer = null
      }
    },
    unlockRoute() {
      this.clearRouteFallbackTimer()
      this.routeLocked = false
    },
    handleNavClick(targetPath) {
      if (this.routeLocked || this.$route.path === targetPath) {
        return
      }

      // 已有待更新版本时，借用户切页的时机顺便整页加载到最新版
      if (hasPendingUpdate()) {
        const targetItem = this.navItems.find((item) => item.path === targetPath)
        applyPendingUpdate(targetItem?.href)
        return
      }

      this.routeLocked = true
      this.clearRouteFallbackTimer()
      this.routeLockFallbackTimer = setTimeout(() => {
        this.unlockRoute()
      }, 500)

      this.$router.push(targetPath).catch(() => {
        this.unlockRoute()
      })
    },
  },
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body,
#app {
  min-height: 100%;
}

html {
  overflow-y: scroll;
  scrollbar-gutter: stable;
}

body {
  font-family: "LXGW WenKai", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
  background: #f7efd9;
  overflow-x: hidden;
}
</style>
