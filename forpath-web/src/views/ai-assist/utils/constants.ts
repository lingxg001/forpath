import type { ReportForm, Suggestion } from '../types'

// 默认报告表单
export const DEFAULT_REPORT_FORM: ReportForm = {
  type: 'iqc',
  dateRange: []
}

// 默认建议列表
export const DEFAULT_SUGGESTIONS: Suggestion[] = [
  {
    type: 'warning',
    title: '室内质控趋势异常',
    description: 'AI检测到IQC质控图有上升趋势，建议检查试剂批号变化'
  },
  {
    type: 'success',
    title: '室间质评表现优秀',
    description: '本月EQA结果全部合格，偏差在允许范围内'
  },
  {
    type: 'info',
    title: '危急值响应时间改善',
    description: 'AI分析显示危急值通知时间平均缩短了15%'
  }
]

// 报告模板
export const REPORT_TEMPLATES: Record<string, string> = {
  iqc: `
    <h3>室内质控智能分析报告</h3>
    <p><strong>分析时间：</strong>2024年1月1日 - 2024年1月31日</p>
    <p><strong>样本总数：</strong>1,234 份</p>
    <hr/>
    <h4>📊 关键发现</h4>
    <ul>
      <li>Westgard 多规则违约率为 2.3%，低于警戒线 5%</li>
      <li>Levey-Jennings 质控图显示趋势稳定</li>
      <li>检测到 2 个潜在的系统误差</li>
    </ul>
    <h4>💡 AI建议</h4>
    <ol>
      <li>建议调整质控品的目标范围，缩小到 ±2SD</li>
      <li>增加每日质控频率，尤其是早班</li>
      <li>对于高值标本，建议采用更严格的规则</li>
    </ol>
  `,
  eqa: `
    <h3>室间质评分析报告</h3>
    <p><strong>分析时间：</strong>2024年1月1日 - 2024年1月31日</p>
    <p><strong>参评项目：</strong>12 项</p>
    <hr/>
    <h4>📊 关键发现</h4>
    <ul>
      <li>总体合格率为 95.8%，表现优秀</li>
      <li>3 个项目获得满分</li>
      <li>1 个项目偏差接近警戒值，需关注</li>
    </ul>
    <h4>💡 AI建议</h4>
    <ol>
      <li>加强接近警戒值项目的室内质控</li>
      <li>建议参加相关培训提升技术能力</li>
      <li>定期与同类实验室进行比对</li>
    </ol>
  `,
  critical: `
    <h3>危急值分析报告</h3>
    <p><strong>分析时间：</strong>2024年1月1日 - 2024年1月31日</p>
    <p><strong>危急值总数：</strong>156 例</p>
    <hr/>
    <h4>📊 关键发现</h4>
    <ul>
      <li>平均响应时间为 8.5 分钟，符合要求</li>
      <li>报告及时率达到 99.2%</li>
      <li>3 例响应时间超过 15 分钟</li>
    </ul>
    <h4>💡 AI建议</h4>
    <ol>
      <li>优化夜班危急值报告流程</li>
      <li>建立危急值追踪机制</li>
      <li>定期培训相关人员</li>
    </ol>
  `,
  comprehensive: `
    <h3>综合质量分析报告</h3>
    <p><strong>分析时间：</strong>2024年1月1日 - 2024年1月31日</p>
    <p><strong>涵盖范围：</strong>IQC、EQA、危急值、标本质量</p>
    <hr/>
    <h4>📊 关键发现</h4>
    <ul>
      <li>整体质量评分：92.5/100</li>
      <li>室内质控合格率：97.8%</li>
      <li>室间质评合格率：95.8%</li>
      <li>危急值响应及时率：99.2%</li>
    </ul>
    <h4>💡 AI建议</h4>
    <ol>
      <li>持续保持当前质量水平</li>
      <li>重点关注室间质评接近警戒值项目</li>
      <li>建议引入更多自动化质控工具</li>
    </ol>
  `
}

// 异常统计数据
export const ANOMALY_STATS = {
  monthAnomaly: 3,
  pending: 1,
  resolved: 2,
  accuracy: '96.5%'
}

// 生成报告延迟时间（毫秒）
export const GENERATE_DELAY = 2000
