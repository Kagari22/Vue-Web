const MIN_CHECK_INTERVAL_MS = 60 * 1000

let lastCheckedAt = 0
let checking = false
let updateAvailable = false
const listeners = new Set()

function notifyUpdateAvailable() {
  updateAvailable = true
  listeners.forEach((callback) => {
    try {
      callback()
    } catch {
      // 忽略回调异常
    }
  })
}

async function fetchRemoteVersion() {
  try {
    const versionUrl = `${import.meta.env.BASE_URL}version.json?t=${Date.now()}`
    const response = await fetch(versionUrl, { cache: 'no-store' })
    if (!response.ok) {
      return ''
    }
    const payload = await response.json()
    return typeof payload?.version === 'string' ? payload.version : ''
  } catch {
    return ''
  }
}

async function checkForUpdate(force = false) {
  if (!import.meta.env.PROD || checking || updateAvailable) {
    return
  }

  const now = Date.now()
  if (!force && now - lastCheckedAt < MIN_CHECK_INTERVAL_MS) {
    return
  }

  checking = true
  lastCheckedAt = now

  try {
    const remoteVersion = await fetchRemoteVersion()
    const currentVersion = typeof __APP_BUILD_VERSION__ === 'string' ? __APP_BUILD_VERSION__ : ''
    if (remoteVersion && currentVersion && remoteVersion !== currentVersion) {
      notifyUpdateAvailable()
    }
  } finally {
    checking = false
  }
}

export function hasPendingUpdate() {
  return updateAvailable
}

export function onUpdateAvailable(callback) {
  listeners.add(callback)
  if (updateAvailable) {
    callback()
  }
  return () => {
    listeners.delete(callback)
  }
}

export function applyPendingUpdate(targetHref) {
  if (targetHref) {
    window.location.assign(targetHref)
    return
  }
  window.location.reload()
}

export function startVersionListeners() {
  if (!import.meta.env.PROD) {
    return
  }

  // 延迟到首帧渲染之后静默检测，完全不阻塞首屏挂载
  const scheduleInitialCheck = () => {
    checkForUpdate(true)
  }

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(scheduleInitialCheck, { timeout: 1500 })
  } else {
    window.setTimeout(scheduleInitialCheck, 600)
  }

  // 从浏览器 BFCache 恢复时检查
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
