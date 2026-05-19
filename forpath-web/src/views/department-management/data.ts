export interface Dept {
  id: number
  name: string
  code?: string
  type?: string
  parentId?: number | null
  managerId?: number | null
  manager?: string
  phone?: string
  location?: string
  description?: string
  personnelCount?: number
  status: string
  level?: number
  sortOrder?: number
  children?: Dept[]
}

export interface User {
  id: number
  username: string
  name: string
}

export interface Personnel {
  id: number
  userId: number
  name: string
  position?: string
  isManager?: boolean
}

export const deptData: Dept[] = [
  {
    id: 1, name: '病理科', code: 'BLK', type: 'CLINICAL', level: 0, parentId: null,
    sortOrder: 1, status: 'ACTIVE', manager: '张主任', phone: '010-12345678', location: '门诊楼3层',
    description: '负责病理诊断及相关技术研究', personnelCount: 25,
    children: [
      { id: 2, name: '诊断组', code: 'ZDZ', type: 'CLINICAL', level: 1, parentId: 1, sortOrder: 1, status: 'ACTIVE', manager: '李副主任', phone: '010-12345679', location: '门诊楼3层A区', description: '负责病理诊断工作', personnelCount: 8, children: [] },
      { id: 3, name: '技术组', code: 'JSZ', type: 'MEDICAL_TECH', level: 1, parentId: 1, sortOrder: 2, status: 'ACTIVE', manager: '刘技师', phone: '010-12345680', location: '门诊楼3层B区', description: '负责病理技术操作', personnelCount: 10,
        children: [
          { id: 31, name: '取材组', code: 'QCZ', type: 'MEDICAL_TECH', level: 2, parentId: 3, sortOrder: 1, status: 'ACTIVE', manager: '陈技师', phone: '010-12345681', location: '门诊楼3层B1区', description: '负责标本取材工作', personnelCount: 3, children: [] },
          { id: 32, name: '包埋切片组', code: 'BMQPZ', type: 'MEDICAL_TECH', level: 2, parentId: 3, sortOrder: 2, status: 'ACTIVE', manager: '陈技师', phone: '010-12345682', location: '门诊楼3层B2区', description: '负责包埋切片制作', personnelCount: 4, children: [] },
          { id: 33, name: '染色组', code: 'RSZ', type: 'MEDICAL_TECH', level: 2, parentId: 3, sortOrder: 3, status: 'ACTIVE', manager: '孙技师', phone: '010-12345683', location: '门诊楼3层B3区', description: '负责染色及封片工作', personnelCount: 3, children: [] }
        ]
      },
      { id: 4, name: '细胞学组', code: 'XBX', type: 'CLINICAL', level: 1, parentId: 1, sortOrder: 3, status: 'ACTIVE', manager: '王医生', phone: '010-12345684', location: '门诊楼3层C区', description: '负责细胞学诊断', personnelCount: 3, children: [] },
      { id: 5, name: '分子病理组', code: 'FZBL', type: 'MEDICAL_TECH', level: 1, parentId: 1, sortOrder: 4, status: 'ACTIVE', manager: '赵医生', phone: '010-12345685', location: '门诊楼3层D区', description: '负责分子病理检测', personnelCount: 2, children: [] },
      { id: 6, name: '免疫组化组', code: 'MYZ', type: 'MEDICAL_TECH', level: 1, parentId: 1, sortOrder: 5, status: 'ACTIVE', manager: '刘技师', phone: '010-12345686', location: '门诊楼3层E区', description: '负责免疫组化检测', personnelCount: 4, children: [] },
      { id: 7, name: '质量管理组', code: 'ZLGL', type: 'FUNCTIONAL', level: 1, parentId: 1, sortOrder: 6, status: 'ACTIVE', manager: '周质控', phone: '010-12345687', location: '门诊楼3层F区', description: '负责质量管理体系运行', personnelCount: 2, children: [] },
      { id: 8, name: '档案管理组', code: 'DAGL', type: 'ADMINISTRATIVE', level: 1, parentId: 1, sortOrder: 7, status: 'ACTIVE', manager: '孙技师', phone: '010-12345688', location: '门诊楼3层G区', description: '负责病理档案管理', personnelCount: 2, children: [] }
    ]
  }
]

export const userData: User[] = [
  { id: 1, username: 'zhangsan', name: '张三' },
  { id: 2, username: 'lisi', name: '李四' },
  { id: 3, username: 'wangwu', name: '王五' },
  { id: 4, username: 'zhaoliu', name: '赵六' },
  { id: 5, username: 'sunqi', name: '孙七' },
  { id: 6, username: 'zhouba', name: '周八' },
  { id: 7, username: 'wujiu', name: '吴九' },
  { id: 8, username: 'zhengshi', name: '郑十' },
  { id: 9, username: 'kongyi', name: '孔一' },
  { id: 10, username: 'suner', name: '孙二' }
]

export const personnelData: Record<number, Personnel[]> = {
  1: [{ id: 101, userId: 1, name: '张主任', position: '主任医师', isManager: true }],
  2: [{ id: 102, userId: 2, name: '李副主任', position: '副主任医师', isManager: true }],
  3: [{ id: 103, userId: 3, name: '刘技师', position: '主管技师', isManager: true }, { id: 104, userId: 4, name: '陈技师', position: '技师', isManager: false }],
  31: [{ id: 105, userId: 4, name: '陈技师', position: '技师', isManager: true }],
  32: [{ id: 106, userId: 5, name: '孙技师', position: '技师', isManager: true }],
  33: [{ id: 107, userId: 6, name: '赵技师', position: '技师', isManager: true }],
  4: [{ id: 108, userId: 7, name: '王医生', position: '主治医师', isManager: true }],
  5: [{ id: 109, userId: 8, name: '赵医生', position: '副主任医师', isManager: true }],
  6: [{ id: 110, userId: 3, name: '刘技师', position: '主管技师', isManager: true }],
  7: [{ id: 111, userId: 9, name: '周质控', position: '质控员', isManager: true }],
  8: [{ id: 112, userId: 10, name: '孙技师', position: '技师', isManager: true }]
}
