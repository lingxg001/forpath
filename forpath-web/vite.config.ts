import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  base: '/',
  plugins: [
    vue(),
    visualizer({
      open: false,
      gzipSize: true,
      brotliSize: true,
      filename: 'stats.html',
    }),

  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/element-theme.scss" as *;`,
      },
    },
  },
  server: {
    port: 5174,
    host: true,
    allowedHosts: ['localhost', '127.0.0.1'],
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        // 可选：rewrite路径，如果后端接口不需要/api前缀
        // rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
  optimizeDeps: {
    include: ['@element-plus/icons-vue']
  },
  // 生产构建优化
  build: {
    // 目标浏览器
    target: 'es2015',
    // 压缩选项
    minify: 'terser',
    terserOptions: {
      compress: {
        // 去除 console 和 debugger
        drop_console: true,
        drop_debugger: true,
        // 压缩级别
        passes: 2,
      },
      mangle: {
        // 变量名混淆
        safari10: true,
      },
      format: {
        // 去除注释
        comments: false,
      },
    },
    // 不生成 source map（保护源码）
    sourcemap: false,
    //  chunk 大小警告
    chunkSizeWarningLimit: 2000,
    // 静态资源处理
    assetsInlineLimit: 4096,
    // 输出目录
    outDir: 'dist',
    // 清空输出目录
    emptyOutDir: true,
    // 资源文件名哈希（缓存控制）
    rollupOptions: {
      output: {
        // 入口文件
        entryFileNames: 'assets/[name]-[hash].js',
        // chunk 文件
        chunkFileNames: 'assets/[name]-[hash].js',
        // 资源文件
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.')
          const ext = info[info.length - 1]
          if (/\.(png|jpe?g|gif|svg|ico|webp)$/i.test(assetInfo.name)) {
            return 'assets/images/[name]-[hash][extname]'
          }
          if (/\.(woff2?|ttf|otf|eot)$/i.test(assetInfo.name)) {
            return 'assets/fonts/[name]-[hash][extname]'
          }
          return 'assets/[name]-[hash][extname]'
        },
        // 手动分块（优化加载）
        manualChunks(id) {
          // 只处理 node_modules 中的模块
          if (!id.includes('node_modules')) return

          // echarts 全家桶单独打包（避免重复打包到各页面）
          if (id.includes('node_modules/echarts') || id.includes('node_modules/vue-echarts') || id.includes('node_modules/zrender')) {
            return 'echarts'
          }
          // Element Plus 单独打包
          if (id.includes('node_modules/element-plus')) {
            return 'element-plus'
          }
          // Vue 核心
          if (id.includes('node_modules/vue/') || id.includes('node_modules/vue-router') || id.includes('node_modules/pinia')) {
            return 'vue-vendor'
          }
          // 图标
          if (id.includes('node_modules/@element-plus/icons-vue')) {
            return 'icons'
          }
          // 工具库
          if (id.includes('node_modules/axios') || id.includes('node_modules/dayjs') || id.includes('node_modules/lodash-es')) {
            return 'utils'
          }
        },
      },
    },
  },
})
