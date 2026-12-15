<template>
  <div class="not-found-content route-panel">
    <div class="card not-found-card">
      <p class="eyebrow">404 NOT FOUND</p>
      <h1>页面走丢了</h1>
      <p class="not-found-note">当前访问的地址不存在，可能已被移动或输入有误。</p>
      <div class="not-found-actions">
        <button class="not-found-btn primary" type="button" @click="$router.push('/')">
          返回首页
        </button>
        <button class="not-found-btn" type="button" @click="$router.push('/links')">
          浏览常用链接
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFoundView',
}
</script>

<style scoped>
.not-found-content {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.not-found-card {
  width: min(560px, 100%);
  padding: clamp(32px, 5vw, 48px);
  text-align: center;
}

.eyebrow {
  margin: 0 0 10px;
  color: rgba(253, 230, 138, 0.92);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.22em;
}

.not-found-card h1 {
  margin: 0;
  font-size: clamp(28px, 4vw, 38px);
  color: #fff;
}

.not-found-note {
  margin-top: 14px;
  color: rgba(248, 250, 252, 0.78);
  font-size: 16px;
  line-height: 1.6;
}

.not-found-actions {
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.not-found-btn {
  min-height: 42px;
  padding: 0 20px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
  font: inherit;
  font-size: 15px;
  cursor: pointer;
  transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease;
}

.not-found-btn:hover {
  transform: translateY(-2px);
  border-color: rgba(196, 181, 253, 0.72);
  background: rgba(167, 139, 250, 0.24);
}

.not-found-btn.primary {
  border-color: rgba(147, 197, 253, 0.52);
  background: linear-gradient(135deg, rgba(244, 114, 182, 0.26), rgba(96, 165, 250, 0.28));
}
</style>
