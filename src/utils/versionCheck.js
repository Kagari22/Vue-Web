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

async function checkForUpdate(force = false) {
  if (!import.meta.env.PROD || checking) {
    return
  }

  const now = Date.now()
  if (!force && now - lastCheckedAt < MIN_CHECK_INTERVAL_MS) {
    return
  }

  checking = true
  lastCheckedAt = now

  try {
    const versionUrl = `${import.meta.env.BASE_URL}version.json?t=${now}`
    const response = await fetch(versionUrl, { cache: 'no-store' })
    if (!response.ok) {
      return
    }

    const payload = await response.json()
    const remoteVersion = typeof payload?.version === 'string' ? payload.version : ''
    const currentVersion = typeof __APP_BUILD_VERSION__ === 'string' ? __APP_BUILD_VERSION__ : ''

    if (!remoteVersion || !currentVersion || remoteVersion === currentVersion) {
      return
    }

    // 同一远端版本最多自动刷新一次，防止异常缓存环境下出现刷新循环
    if (readSession(RELOADED_VERSION_KEY) === remoteVersion) {
      return
    }

    writeSession(RELOADED_VERSION_KEY, remoteVersion)
    window.location.reload()
  } catch {
    // 网络离线或临时不可达时静默忽略
  } finally {
    checking = false
  }
}

export function startVersionCheck() {
  if (!import.meta.env.PROD) {
    return
  }

  // 页面加载完成后立刻检查一次，解决直接打开命中旧 index.html 缓存的问题
  checkForUpdate(true)

  // 从浏览器 BFCache（前进/后退/标签页恢复）回来时立即检查
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      checkForUpdate(true)
    }
  })

  // 标签页从后台切回前台时按节流间隔检查
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkForUpdate(false)
    }
  })
}
