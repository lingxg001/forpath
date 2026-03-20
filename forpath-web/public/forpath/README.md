# 角色管理页面 - 独立HTML版本

## 文件说明

此目录包含角色管理页面的独立HTML版本，与Vue SPA版本功能完全一致。

## 两个版本的对比

| 特性 | Vue SPA版本 | 独立HTML版本 |
|-----|:-----------:|:------------:|
| **URL路径** | `/#/role-permission-management` | `/forpath/role-permission-management.html` |
| **技术栈** | Vue 3 + Vue Router + Element Plus | Vue 3 (CDN) + Element Plus (CDN) |
| **构建方式** | 需要npm构建 | 无需构建，直接使用 |
| **部署方式** | 需要Web服务器支持history模式 | 任何静态文件服务器 |
| **SEO友好** | ❌ 需要SSR | ✅ 更好的SEO |

## 访问地址

### 开发环境
```
http://localhost:5175/forpath/role-permission-management.html
```

### 生产环境
```
http://your-domain/forpath/role-permission-management.html
```

## 文件结构

```
forpath/
├── role-permission-management.html    # 独立HTML页面
└── README.md                          # 本说明文件
```

## 功能清单

- ✅ 角色列表展示
- ✅ 新增角色
- ✅ 编辑角色
- ✅ 查看角色详情
- ✅ 表单验证
- ✅ 响应式布局
- ✅ Element Plus UI组件

## CDN依赖

- Vue 3: `https://unpkg.com/vue@3/dist/vue.global.js`
- Element Plus: `https://unpkg.com/element-plus/dist/index.full.js`
- Element Plus CSS: `https://unpkg.com/element-plus/dist/index.css`
- Element Plus Icons: `https://unpkg.com/@element-plus/icons-vue/dist/index.iife.min.js`

## 注意事项

1. 此页面需要网络连接以加载CDN资源
2. 如需离线使用，请将CDN资源下载到本地
3. 数据为模拟数据，实际使用时需连接后端API
