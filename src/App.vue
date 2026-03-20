<template>
  <div class="app">
    <header class="app-header">
      <div class="header-left">
        <h1 class="app-title">JSON Format Tools</h1>
      </div>
      <nav class="header-nav">
        <router-link to="/" class="nav-link" active-class="active">
          格式化
        </router-link>
        <router-link to="/diff" class="nav-link" active-class="active">
          对比差异
        </router-link>
      </nav>
    </header>
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
</script>

<style>
:root {
  --primary-color: #4a90d9;
  --primary-hover-color: #3a7bc8;
  --border-color: #e0e0e0;
  --bg-color: #ffffff;
  --header-bg: #f8f9fa;
  --text-color: #333333;
  --text-muted: #666666;
  --placeholder-color: #999999;
  --btn-bg: #ffffff;
  --btn-hover-bg: #f0f0f0;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  font-size: 14px;
  color: var(--text-color);
  background: var(--bg-color);
}

.app {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 56px;
  background: var(--header-bg);
  border-bottom: 1px solid var(--border-color);
  -webkit-app-region: drag;
}

.header-left {
  display: flex;
  align-items: center;
}

.app-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
}

.header-nav {
  display: flex;
  gap: 8px;
  -webkit-app-region: no-drag;
}

.nav-link {
  padding: 8px 16px;
  text-decoration: none;
  color: var(--text-muted);
  border-radius: 4px;
  transition: all 0.2s;
}

.nav-link:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.nav-link.active {
  background: var(--primary-color);
  color: #fff;
}

.app-main {
  flex: 1;
  overflow: hidden;
}
</style>
