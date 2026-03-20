import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';

// Element Plus 样式
import 'element-plus/dist/index.css';

// 自定义样式覆盖 - 必须在 Element Plus 之后导入
import '@/styles/variables.css';
import '@/styles/element-override.css';
import '@/styles/colors.css';

import App from './App.vue';
import router from './router';
import { permission, license, vFeature, vUpgrade } from '@/directives/permission';

const app = createApp(App);

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 注册权限指令
app.directive('permission', permission);
app.directive('license', license);
app.directive('feature', vFeature);
app.directive('upgrade', vUpgrade);

app.use(createPinia());
app.use(router);
app.use(ElementPlus);

app.mount('#app');
