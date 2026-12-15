const RELOADED_VERSION_KEY = 'kagari-reloaded-version'
const MIN_CHECK_INTERVAL_MS = 60 * 1000

let lastCheckedAt = 0
let checking = false

function readSession(key) {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeSession(key, value) {
  try {
    window.sessionStorage.setItem(key, value)
  } catch {
    // 忽略无痕模式异常
  }
}

async function fetchRemoteVersion(timeoutMs = 0) {
  const controller = timeoutMs > 0 && typeof AbortController !== 'undefined' ? new AbortController() : null
  let timer = null

  if (controller) {
    timer = window.setTimeout(() => {
      controller.abort()
    }, timeoutMs)
  }

  try {
    const versionUrl = `${import.meta.env.BASE_URL}version.json?t=${Date.now()}`
    const response = await fetch(versionUrl, {
      cache: 'no-store',
      signal: controller?.signal,
    })
    if (!response.ok) {
      return ''
    }

    const payload = await response.json()
    return typeof payload?.version === 'string' ? payload.version : ''
  } catch {
    return ''
  } finally {
    if (timer !== null) {
      window.clearTimeout(timer)
    }
  }
}

async function checkForUpdate({ force = false, timeoutMs = 0 } = {}) {
  if (!import.meta.env.PROD || checking) {
    return false
  }

  const now = Date.now()
  if (!force && now - lastCheckedAt < MIN_CHECK_INTERVAL_MS) {
    return false
  }

  checking = true
  lastCheckedAt = now

  try {
    const remoteVersion = await fetchRemoteVersion(timeoutMs)
    const currentVersion = typeof __APP_BUILD_VERSION__ === 'string' ? __APP_BUILD_VERSION__ : ''

    if (!remoteVersion || !currentVersion || remoteVersion === currentVersion) {
      return false
    }

    // 同一远端版本最多自动刷新一次，防止异常缓存环境下出现刷新循环
    if (readSession(RELOADED_VERSION_KEY) === remoteVersion) {
      return false
    }

    writeSession(RELOADED_VERSION_KEY, remoteVersion)
    window.location.reload()
    return true
  } finally {
    checking = false
  }
}

// 在 Vue 挂载之前限时检查一次，避免先渲染旧版卡片再触发重载
export function checkBeforeMount(timeoutMs = 350) {
  return checkForUpdate({ force: true, timeoutMs })
}

export function startVersionListeners() {
  if (!import.meta.env.PROD) {
    return
  }

  // 从浏览器 BFCache（前进/后退/标签页恢复）回来时立即检查
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      checkForUpdate({ force: true })
    }
  })

  // 标签页从后台切回前台时按节流间隔检查
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkForUpdate({ force: false })
    }
  })
}
