export function isExternalUrl(url) {
  return /^https?:\/\//i.test(url)
}

// 站内静态页（public 下的资源）需要拼上部署 base，外链原样返回
export function resolveHref(url) {
  if (isExternalUrl(url)) {
    return url
  }
  return `${import.meta.env.BASE_URL}${url.replace(/^\//, '')}`
}
