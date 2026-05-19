// 管理要求方式 - 常量定义

import type { DocStructureItem, ApproachSelectorFeature } from '../types'

// A方式文件架构
export const aDocStructure: DocStructureItem[] = [
  { level: 1, icon: 'Document', name: '质量手册', desc: '阐述质量方针、目标及体系范围' },
  { level: 2, icon: 'Folder', name: '程序文件', desc: '描述跨部门活动的流程（约15-20个）' },
  { level: 3, icon: 'Document', name: '作业指导书', desc: '详细操作说明、SOP、检验方法' },
  { level: 4, icon: 'Document', name: '记录表单', desc: '质量记录、检验记录、管理记录' }
]

// B方式文件架构
export const bDocStructure: DocStructureItem[] = [
  { level: 1, icon: 'Document', name: '质量手册（ISO 9001）', desc: '包含ISO 9001要求的全部内容' },
  { level: 1, icon: 'Link', name: '对照与补充文件', desc: 'ISO 15189与ISO 9001条款对照、补充要求', isSpecial: true },
  { level: 2, icon: 'Folder', name: '程序文件', desc: 'ISO 9001程序 + ISO 15189补充程序' },
  { level: 3, icon: 'Document', name: '作业指导书', desc: '医学实验室特定操作指导书' },
  { level: 4, icon: 'Document', name: '记录表单', desc: '满足两个标准要求的记录' }
]

// 选择器配置
export const approachSelectorConfig: ApproachSelectorFeature[] = [
  {
    value: 'A',
    label: 'A方式',
    tagType: 'success',
    title: '按ISO 15189全面实施',
    tip: '推荐新建实验室使用',
    features: ['体系结构简洁', '条款对应清晰', '专门针对医学实验室']
  },
  {
    value: 'B',
    label: 'B方式',
    tagType: 'warning',
    title: '按ISO 9001实施+补充',
    tip: '推荐已有ISO 9001认证使用',
    features: ['利用现有体系基础', '便于机构整体整合', '需建立条款对照']
  }
]

// 状态样式映射
export const approachClassMap: Record<string, string> = {
  'A': 'text-success',
  'B': 'text-warning',
  '': 'text-muted'
}

export const approachTextMap: Record<string, string> = {
  'A': 'A方式',
  'B': 'B方式',
  '': '未选择'
}
