<template>
  <div class="help-page">
    <aside class="sidebar">
      <div class="sidebar-header">
        <el-icon size="24"><QuestionFilled /></el-icon>
        <span>帮助中心</span>
      </div>
      <nav class="sidebar-nav">
        <a
          v-for="item in navItems"
          :key="item.id"
          :class="{ active: activeSection === item.id }"
          @click.prevent="scrollTo(item.id)"
        >
          <el-icon size="16"><component :is="item.icon" /></el-icon>
          {{ item.title }}
        </a>
      </nav>
      <div class="sidebar-footer">
        <el-button type="primary" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回系统
        </el-button>
      </div>
    </aside>

    <main class="main">
      <!-- 搜索区 -->
      <div class="search-box">
        <h1>如何帮助您？</h1>
        <el-input
          v-model="searchQuery"
          placeholder="搜索问题，如：重置密码、导出报表、质控失控..."
          size="large"
          clearable
          :prefix-icon="Search"
        />
      </div>

      <!-- 快捷卡片 -->
      <div class="shortcut-grid">
        <div
          v-for="s in shortcuts"
          :key="s.id"
          class="shortcut-card"
          @click="scrollTo(s.id)"
        >
          <div class="shortcut-icon" :style="{ background: s.bg }">
            <el-icon size="24" color="white"><component :is="s.icon" /></el-icon>
          </div>
          <div class="shortcut-text">
            <div class="shortcut-title">{{ s.title }}</div>
            <div class="shortcut-desc">{{ s.desc }}</div>
          </div>
        </div>
      </div>

      <!-- 内容区 -->
      <div class="sections">
        <!-- 快速入门 -->
        <section id="quickstart" class="section">
          <h2><el-icon><Promotion /></el-icon> 快速入门</h2>
          <div class="steps">
            <div v-for="(step, i) in steps" :key="i" class="step">
              <div class="step-badge">{{ i + 1 }}</div>
              <div class="step-content">
                <h4>{{ step.title }}</h4>
                <p>{{ step.desc }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 操作指南 -->
        <section id="guides" class="section">
          <h2><el-icon><Document /></el-icon> 操作指南</h2>
          <el-collapse>
            <el-collapse-item title="人员档案管理" name="g1">
              <ul class="guide-list">
                <li><b>新增人员</b>：点击"新增" → 填写基本信息 → 上传资质证书 → 保存</li>
                <li><b>培训记录</b>：人员详情页 → "培训记录"标签 → 添加培训信息</li>
                <li><b>能力评估</b>：点击"能力验证" → 选择项目 → 上传报告 → 记录结论</li>
                <li><b>批量导出</b>：勾选人员 → "批量导出" → 选择 PDF/Excel 格式</li>
              </ul>
            </el-collapse-item>
            <el-collapse-item title="设备管理" name="g2">
              <ul class="guide-list">
                <li><b>设备台账</b>：记录名称、型号、编号、制造商、启用日期、存放位置</li>
                <li><b>校准管理</b>：设置校准周期 → 系统到期提醒 → 上传校准证书</li>
                <li><b>维护保养</b>：制定计划 → 按时执行 → 记录内容和执行人</li>
                <li><b>故障报修</b>：填写故障描述 → 提交申请 → 记录维修结果</li>
              </ul>
            </el-collapse-item>
            <el-collapse-item title="室内质控（IQC）" name="g3">
              <ul class="guide-list">
                <li><b>质控品设置</b>：添加名称、批号、靶值、标准差、允许范围</li>
                <li><b>数据录入</b>：每日录入质控结果 → 自动计算偏差并绘制 L-J 图</li>
                <li><b>失控处理</b>：数据超标自动标红 → 填写原因 → 记录纠正措施</li>
                <li><b>月度汇总</b>：自动生成汇总报告，含 CV%、偏差趋势图</li>
              </ul>
            </el-collapse-item>
            <el-collapse-item title="不符合项管理" name="g4">
              <ul class="guide-list">
                <li><b>开具</b>：描述不符合事实 → 选择 ISO 15189 条款 → 确定责任部门</li>
                <li><b>原因分析</b>：责任部门分析根本原因（建议使用 5Why 法）</li>
                <li><b>纠正措施</b>：制定措施、责任人、完成期限</li>
                <li><b>效果验证</b>：上传验证证据 → 质管部审核关闭</li>
              </ul>
            </el-collapse-item>
            <el-collapse-item title="统计报表" name="g5">
              <ul class="guide-list">
                <li><b>工作量统计</b>：按项目、人员、月份统计检测量</li>
                <li><b>质控指标</b>：IQC 合格率、EQA 成绩、不符合项关闭率</li>
                <li><b>导出报表</b>：支持 Excel/PDF，可设置定时自动邮件发送</li>
              </ul>
            </el-collapse-item>
          </el-collapse>
        </section>

        <!-- 常见问题 -->
        <section id="faq" class="section">
          <h2><el-icon><ChatDotRound /></el-icon> 常见问题</h2>
          <el-collapse>
            <el-collapse-item title="如何重置密码？" name="f1">
              <p class="faq-p"><b>管理员重置</b>：联系管理员在【用户管理】中重置。</p>
              <p class="faq-p"><b>自助找回</b>：登录页"忘记密码" → 输入邮箱 → 查收邮件。</p>
              <p class="faq-p"><b>首次登录</b>：默认密码 admin123，登录后强制修改。</p>
            </el-collapse-item>
            <el-collapse-item title="数据如何备份？" name="f2">
              <p class="faq-p"><b>自动备份</b>：【系统配置】→ 设置周期（每天/每周）→ 选择存储路径。</p>
              <p class="faq-p"><b>手动备份</b>：点击"立即备份" → 下载 .sql + 附件压缩包。</p>
              <p class="faq-p"><b>恢复</b>：选择历史备份 → 确认恢复（会覆盖当前数据）。</p>
            </el-collapse-item>
            <el-collapse-item title="如何申请 CNAS 认可？" name="f3">
              <p class="faq-p">进入【体系建立向导】→ 完成现状评估（约 200 题）→ 查看差距分析报告 → 按向导完善文件/培训/设备 → 运行 6 个月后申请内审/管评 → 提交认可申请。</p>
            </el-collapse-item>
            <el-collapse-item title="系统支持哪些浏览器？" name="f4">
              <p class="faq-p">推荐 Chrome 90+ / Edge 90+ / Firefox 88+ / Safari 14+。</p>
              <p class="faq-p"><b>不支持</b>：IE 全系列、360 兼容模式。显示异常请切换极速模式。</p>
            </el-collapse-item>
            <el-collapse-item title="质控图数据点变红是什么意思？" name="f5">
              <p class="faq-p">表示质控<strong>失控</strong>，超出控制限。常见规则：</p>
              <ul class="guide-list">
                <li>1₃ₛ：单个点超出 ±3SD（失控）</li>
                <li>2₂ₛ：同批次两点同方向超出 ±2SD</li>
                <li>R₄ₛ：同批次两点差值超出 ±4SD</li>
              </ul>
              <p class="faq-p">出现失控后应<strong>立即停止该批次制片流程</strong>，排查原因并记录。</p>
            </el-collapse-item>
            <el-collapse-item title="批量导入有什么要求？" name="f6">
              <p class="faq-p">点击"下载模板" → 按模板填写（勿改表头）→ 导入 → 系统校验 → 确认导入。单次不超过 1000 条，文件不超过 10MB。</p>
            </el-collapse-item>
          </el-collapse>
        </section>

        <!-- 故障排查 -->
        <section id="troubleshoot" class="section">
          <h2><el-icon><Tools /></el-icon> 故障排查</h2>
          <div class="troubleshoot-grid">
            <div v-for="(t, i) in troubleshoots" :key="i" class="troubleshoot-card">
              <h4>{{ t.title }}</h4>
              <div v-for="(q, j) in t.items" :key="j" class="trouble-row">
                <div class="trouble-q">{{ q.q }}</div>
                <div class="trouble-a">{{ q.a }}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 联系支持 -->
        <section id="contact" class="section">
          <h2><el-icon><Phone /></el-icon> 联系支持</h2>
          <div class="contact-grid">
            <div class="contact-box">
              <el-icon size="28" color="#409eff"><UserFilled /></el-icon>
              <h4>技术支持</h4>
              <p>系统使用问题、功能咨询、操作指导</p>
              <div class="contact-detail">
                <span><el-icon><Phone /></el-icon> 请联系医院信息科</span>
                <span><el-icon><Message /></el-icon> 由管理员配置技术支持邮箱</span>
                <span><el-icon><Timer /></el-icon> 工作时间请咨询相关部门</span>
              </div>
            </div>
            <div class="contact-box">
              <el-icon size="28" color="#67c23a"><FirstAidKit /></el-icon>
              <h4>业务咨询</h4>
              <p>病理质量管理、CNAS 认可、体系文件</p>
              <div class="contact-detail">
                <span><el-icon><Phone /></el-icon> 请联系病理科质量负责人</span>
                <span><el-icon><Message /></el-icon> 由管理员配置业务咨询邮箱</span>
                <span><el-icon><Timer /></el-icon> 工作时间请咨询相关部门</span>
              </div>
            </div>
          </div>
          <div class="version-bar">
            Forpath v3.0.0 · CNAS-CL02:2023 · Chrome 90+ / Edge 90+ / Firefox 88+
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  QuestionFilled, ArrowLeft, Promotion, Document, ChatDotRound,
  Phone, Tools, Search, Reading, UserFilled, Message, Timer,
  Warning, List, DataLine
} from '@element-plus/icons-vue'

const searchQuery = ref('')
const activeSection = ref('quickstart')

const navItems = [
  { id: 'quickstart', title: '快速入门', icon: Promotion },
  { id: 'guides', title: '操作指南', icon: Document },
  { id: 'faq', title: '常见问题', icon: ChatDotRound },
  { id: 'troubleshoot', title: '故障排查', icon: Tools },
  { id: 'contact', title: '联系支持', icon: Phone },
]

const shortcuts = [
  { id: 'quickstart', title: '新手指南', desc: '四步快速上手', icon: Reading, bg: '#409eff' },
  { id: 'guides', title: '操作手册', desc: '各功能详细说明', icon: List, bg: '#67c23a' },
  { id: 'faq', title: '常见问题', desc: '热门问题解答', icon: ChatDotRound, bg: '#e6a23c' },
  { id: 'troubleshoot', title: '故障排查', desc: '常见问题修复', icon: Warning, bg: '#f56c6c' },
]

const steps = [
  { title: '登录系统', desc: '使用管理员分配的账号密码登录。首次登录建议立即修改默认密码（admin / admin123）。' },
  { title: '完善机构信息', desc: '进入【法人主体管理】填写实验室名称、地址、认可项目等基础信息。' },
  { title: '配置体系文件', desc: '在【体系文件控制】中上传质量手册、程序文件，按 ISO 15189 第 8 章结构组织。' },
  { title: '录入基础数据', desc: '依次录入人员、设备、检测项目、试剂耗材等。支持 Excel 批量导入。' },
]

const troubleshoots = [
  {
    title: '页面卡顿 / 加载慢',
    items: [
      { q: '浏览器缓存过多', a: '按 Ctrl+F5 强制刷新或清除缓存' },
      { q: '查询数据量太大', a: '添加筛选条件或分页查看（每页 50 条）' },
      { q: '网络延迟', a: '检查网络或联系 IT 检查服务器' },
      { q: '浏览器版本低', a: '升级到 Chrome/Edge 90 以上' },
    ]
  },
  {
    title: '登录异常',
    items: [
      { q: '账号或密码错误', a: '检查 Caps Lock；确认账号未过期；联系管理员重置' },
      { q: '账号已被锁定', a: '连续 5 次输错锁定 30 分钟，或联系管理员解锁' },
      { q: '页面白屏', a: '清除缓存；更换浏览器；检查防火墙' },
      { q: '验证码不显示', a: '刷新页面；关闭广告拦截插件' },
    ]
  },
  {
    title: '数据保存失败',
    items: [
      { q: '必填项不能为空', a: '检查红色星号标记的必填字段' },
      { q: '数据格式错误', a: '日期格式 YYYY-MM-DD；数字不含中文' },
      { q: '文件过大', a: '单文件不超过 50MB；压缩图片后上传' },
      { q: '网络错误', a: '检查网络；稍后重试；联系管理员' },
    ]
  },
  {
    title: '报表导出异常',
    items: [
      { q: '导出按钮无反应', a: '确认已选数据；等待加载完成后再导出' },
      { q: '导出内容为空', a: '检查筛选条件；确认当前页有数据' },
      { q: 'Excel 乱码', a: '用 WPS 或 Excel 2016+ 打开' },
      { q: 'PDF 导出失败', a: '数据量大时分页导出；检查弹窗拦截' },
    ]
  },
]

const scrollTo = (id: string) => {
  activeSection.value = id
  const el = document.getElementById(id)
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY - 100
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}

onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          activeSection.value = entry.target.id
        }
      })
    },
    { rootMargin: '-100px 0px -60% 0px' }
  )
  document.querySelectorAll('section[id]').forEach((sec) => observer.observe(sec))
})
</script>

<style scoped lang="scss">
.help-page {
  display: flex;
  min-height: 100vh;
  background: #f8f9fb;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 侧边栏 */
.sidebar {
  width: 240px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
}

.sidebar-header {
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  font-weight: 600;
  color: #1a1a1a;
}

.sidebar-nav {
  flex: 1;
  padding: 12px;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 8px;
    color: #555;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
    margin-bottom: 2px;
    text-decoration: none;

    &:hover {
      background: #f5f7fa;
      color: #1a1a1a;
    }

    &.active {
      background: #eef4ff;
      color: #2a6aff;
      font-weight: 500;
    }
  }
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid #f0f0f0;
}

/* 主内容区 */
.main {
  flex: 1;
  margin-left: 240px;
  max-width: 900px;
  padding: 48px 40px 80px;
}

/* 搜索 */
.search-box {
  margin-bottom: 32px;

  h1 {
    font-size: 32px;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0 0 16px;
  }

  :deep(.el-input__wrapper) {
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    padding: 4px 16px;
  }

  :deep(.el-input__inner) {
    height: 52px;
    font-size: 15px;
  }
}

/* 快捷卡片 */
.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.shortcut-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #fff;
  border-radius: 12px;
  padding: 18px 16px;
  cursor: pointer;
  border: 1px solid #eee;
  transition: all 0.2s;

  &:hover {
    border-color: #d0d7de;
    box-shadow: 0 4px 12px rgba(0,0,0,0.06);
    transform: translateY(-1px);
  }
}

.shortcut-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.shortcut-title {
  font-weight: 600;
  font-size: 14px;
  color: #1a1a1a;
}

.shortcut-desc {
  font-size: 12px;
  color: #888;
  margin-top: 2px;
}

/* 内容区块 */
.sections {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.section {
  background: #fff;
  border-radius: 16px;
  padding: 28px 32px;
  border: 1px solid #eee;

  h2 {
    font-size: 20px;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0 0 20px;
    display: flex;
    align-items: center;
    gap: 8px;

    .el-icon {
      color: #2a6aff;
    }
  }
}

/* 步骤 */
.steps {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.step {
  display: flex;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.step-badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #2a6aff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  flex-shrink: 0;
}

.step-content {
  h4 {
    margin: 0 0 6px;
    font-size: 15px;
    color: #1a1a1a;
  }

  p {
    margin: 0;
    font-size: 14px;
    color: #666;
    line-height: 1.7;
  }
}

/* 指南列表 */
.guide-list {
  margin: 0;
  padding-left: 18px;

  li {
    margin-bottom: 10px;
    font-size: 14px;
    color: #555;
    line-height: 1.7;

    b {
      color: #1a1a1a;
    }
  }
}

/* FAQ */
.faq-p {
  font-size: 14px;
  color: #555;
  line-height: 1.8;
  margin: 8px 0;
}

/* 故障排查 */
.troubleshoot-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.troubleshoot-card {
  background: #fafbfc;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #f0f0f0;

  h4 {
    margin: 0 0 14px;
    font-size: 15px;
    color: #1a1a1a;
  }
}

.trouble-row {
  padding: 10px 0;
  border-bottom: 1px solid #eee;

  &:last-child {
    border-bottom: none;
  }
}

.trouble-q {
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.trouble-a {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

/* 联系支持 */
.contact-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.contact-box {
  background: #fafbfc;
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  border: 1px solid #f0f0f0;

  h4 {
    margin: 12px 0 4px;
    font-size: 16px;
    color: #1a1a1a;
  }

  p {
    margin: 0 0 16px;
    font-size: 13px;
    color: #888;
  }
}

.contact-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;

  span {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #555;
  }
}

.version-bar {
  text-align: center;
  font-size: 12px;
  color: #aaa;
  padding-top: 16px;
}

/* 覆盖 Element Plus collapse 样式 */
:deep(.el-collapse) {
  border: none;
}

:deep(.el-collapse-item__header) {
  font-size: 15px;
  font-weight: 500;
  color: #1a1a1a;
  border-bottom: 1px solid #f0f0f0;
  padding: 14px 0;
}

:deep(.el-collapse-item__wrap) {
  border-bottom: 1px solid #f0f0f0;
}

:deep(.el-collapse-item__content) {
  padding: 16px 0 20px;
}
</style>
