import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const buildVersion = Date.now().toString(36)

function buildEnhancementsPlugin() {
  let resolvedBase = '/'

  return {
    name: 'kagari-build-enhancements',
    apply: 'build',
    configResolved(config) {
      resolvedBase = config.base || '/'
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: buildVersion }),
      })
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) {
          return html
        }

        const lightWallpaperAsset = Object.keys(bundle).find((fileName) =>
          /assets\/wallpaper-light-.*\.webp$/.test(fileName)
        )
        if (!lightWallpaperAsset) {
          return html
        }

        const href = `${resolvedBase}${lightWallpaperAsset.replace(/^\//, '')}`
        return {
          html,
          tags: [
            {
              tag: 'link',
              attrs: {
                rel: 'preload',
                as: 'image',
                href,
                fetchpriority: 'high',
              },
              injectTo: 'head',
            },
          ],
        }
      },
    },
  }
}

// https://vite.dev/config/
// 本地开发与 Vercel 部署都使用根路径 '/'，不用改动
// GitHub Pages 是项目站点（地址形如 https://<用户名>.github.io/<仓库名>/），
// 由 .github/workflows/deploy.yml 在构建时通过 VITE_BASE 传入 '/Vue-Web/'
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  define: {
    __APP_BUILD_VERSION__: JSON.stringify(buildVersion),
  },
  plugins: [vue(), buildEnhancementsPlugin()],
})
