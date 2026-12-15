<template>
  <div class="card-container route-panel">
    <div class="card card-large">
      <div class="profile-card-content">
        <div class="card-title-row">
          <div class="meme1">
            <img
              :src="daniyaAvatar"
              alt="达妮娅表情包"
              width="594"
              height="593"
              decoding="async"
              fetchpriority="high"
            />
          </div>
          <h2>Kagari's Web</h2>
        </div>

        <p>算法竞赛爱好者 | XCPCer | C++学习中</p>

        <div class="social-links">
          <a
            v-for="item in socialLinks"
            :key="item.name"
            class="social-button"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="item.ariaLabel"
            :title="item.name"
            :data-tooltip="item.name"
          >
            <svg v-if="item.svgPath" viewBox="0 0 24 24" aria-hidden="true" class="brand-svg">
              <path :d="item.svgPath" />
            </svg>
            <img
              v-else
              :src="item.icon"
              :alt="item.name"
              class="social-icon-image"
              decoding="async"
            />
          </a>
        </div>
      </div>
    </div>

    <div class="card card-small">
      <div class="time-panel">
        <div class="time-label">Current Time</div>
        <h3>{{ currentTime }}</h3>
        <p class="time-date">{{ currentDate }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import daniyaAvatar from '../assets/images/daniya-avatar.webp'
import iconClist from '../assets/images/icon-clist.png'
import iconCnblogs from '../assets/images/icon-cnblogs.png'
import iconCsdn from '../assets/images/icon-csdn.png'

const GITHUB_SVG_PATH =
  'M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.009-.866-.014-1.699-2.782.605-3.369-1.344-3.369-1.344-.455-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.004.071 1.532 1.033 1.532 1.033.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.748-1.026 2.748-1.026.546 1.378.203 2.397.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.744 0 .269.18.58.688.481A10.019 10.019 0 0 0 22 12.017C22 6.484 17.523 2 12 2Z'

function formatClock(now = new Date()) {
  return {
    time: now.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }),
    date: now.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    }),
  }
}

export default {
  name: 'HomeView',
  data() {
    const initialClock = formatClock()
    return {
      daniyaAvatar,
      socialLinks: [
        {
          name: 'GitHub',
          url: 'https://github.com/Kagari22',
          ariaLabel: '打开 Kagari22 的 GitHub 主页',
          svgPath: GITHUB_SVG_PATH,
        },
        {
          name: 'Clist',
          url: 'https://clist.by/coder/Kagari22/',
          ariaLabel: '打开 Kagari22 的 Clist 主页',
          icon: iconClist,
        },
        {
          name: '博客园',
          url: 'https://www.cnblogs.com/Kagari22',
          ariaLabel: '打开 Kagari22 的博客园主页',
          icon: iconCnblogs,
        },
        {
          name: 'CSDN',
          url: 'https://blog.csdn.net/Kagari22',
          ariaLabel: '打开 Kagari22 的 CSDN 博客',
          icon: iconCsdn,
        },
      ],
      currentTime: initialClock.time,
      currentDate: initialClock.date,
      clockTimer: null,
    }
  },
  mounted() {
    this.startClock()
    document.addEventListener('visibilitychange', this.handleVisibilityChange)
  },
  beforeUnmount() {
    document.removeEventListener('visibilitychange', this.handleVisibilityChange)
    this.stopClock()
  },
  methods: {
    startClock() {
      this.updateClock()
      this.stopClock()
      this.clockTimer = setInterval(this.updateClock, 1000)
    },
    stopClock() {
      if (this.clockTimer) {
        clearInterval(this.clockTimer)
        this.clockTimer = null
      }
    },
    handleVisibilityChange() {
      if (document.hidden) {
        this.stopClock()
      } else {
        this.startClock()
      }
    },
    updateClock() {
      const { time, date } = formatClock()
      this.currentTime = time
      this.currentDate = date
    },
  },
}
</script>
