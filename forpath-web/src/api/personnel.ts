import type {
  Personnel,
  PersonnelForm,
  PersonnelQueryParams,
  ApiResponse,
  PageData
} from '@/types/personnel'

// const API_BASE = '/api'  // 未使用，暂时注释

// 模拟API延迟
const mockDelay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms))

// MOCK数据存储
let mockPersonnel: Personnel[] = []

// 初始化MOCK数据
const initMockData = () => {
  const saved = localStorage.getItem('mockPersonnel')
  if (saved) {
    mockPersonnel = JSON.parse(saved)
  } else {
    mockPersonnel = [
      {
        id: 1,
        name: '张建国',
        gender: '男',
        birthMonth: '1978-05',
        code: 'P001',
        dept: '诊断科',
        position: '主任医师',
        post: '科室主任',
        education: '研究生',
        degree: '博士',
        school: '北京协和医学院',
        major: '病理学与病理生理学',
        certs: [
          { name: '学历证书', number: '100011200501010001', issueDate: '2005-06-30', expiryDate: '' },
          { name: '学位证书', number: '1000122008010001', issueDate: '2008-06-30', expiryDate: '' },
          { name: '执业医师证书', number: '110101202001011234', issueDate: '2020-06-15', expiryDate: '2025-12-31' },
          { name: '聘任证书', number: '京卫聘字20150001', issueDate: '2015-03-01', expiryDate: '2027-12-31' },
          { name: 'PCR上岗证', number: 'PCR2020BJ001', issueDate: '2020-09-10', expiryDate: '2025-09-09' }
        ],
        authItems: ['常规病理诊断', '术中冰冻诊断', '细胞学诊断', '免疫组化判读', '报告签发'],
        authExpiry: '2025-12-31',
        status: 'active',
        entryDate: '2015-03-01',
        phone: '13800138001',
        email: 'zhangjg@hospital.com'
      },
      {
        id: 2,
        name: '李晓明',
        gender: '男',
        birthMonth: '1988-09',
        code: 'P002',
        dept: '诊断科',
        position: '主治医师',
        post: '诊断医师',
        education: '研究生',
        degree: '硕士',
        school: '复旦大学上海医学院',
        major: '临床病理学',
        certs: [
          { name: '学历证书', number: '100011201001010002', issueDate: '2010-06-30', expiryDate: '' },
          { name: '学位证书', number: '1000122013010002', issueDate: '2013-06-30', expiryDate: '' },
          { name: '执业医师证书', number: '110101201801021234', issueDate: '2018-09-15', expiryDate: '2024-06-30' },
          { name: '聘任证书', number: '京卫聘字20180045', issueDate: '2018-07-01', expiryDate: '2024-06-30' },
          { name: 'HIV检测上岗证', number: 'HIV2019BJ023', issueDate: '2019-05-20', expiryDate: '2024-05-19' }
        ],
        authItems: ['常规病理诊断', '细胞学诊断'],
        authExpiry: '2024-06-30',
        status: 'expiring',
        entryDate: '2018-07-01',
        phone: '13800138002',
        email: 'lixm@hospital.com'
      },
      {
        id: 3,
        name: '王志强',
        gender: '男',
        birthMonth: '1990-03',
        code: 'P003',
        dept: '技术组',
        position: '主管技师',
        post: '技术人员',
        education: '本科',
        degree: '学士',
        school: '华中科技大学同济医学院',
        major: '医学检验技术',
        certs: [
          { name: '学历证书', number: '100011201501010003', issueDate: '2015-06-30', expiryDate: '' },
          { name: '学位证书', number: '100042015010003', issueDate: '2015-06-30', expiryDate: '' },
          { name: '聘任证书', number: '京卫聘字20190120', issueDate: '2019-01-15', expiryDate: '2026-12-31' },
          { name: '免疫组化技术培训证', number: 'IHC2020BJ015', issueDate: '2020-03-10', expiryDate: '2025-03-09' }
        ],
        authItems: ['取材', '制片', '染色'],
        authExpiry: '2026-03-15',
        status: 'active',
        entryDate: '2019-01-15',
        phone: '13800138003',
        email: 'wangzq@hospital.com'
      },
      {
        id: 4,
        name: '赵婷婷',
        gender: '女',
        birthMonth: '1995-12',
        code: 'P004',
        dept: '细胞室',
        position: '住院医师',
        post: '诊断医师',
        education: '研究生',
        degree: '硕士',
        school: '中山大学中山医学院',
        major: '临床病理学',
        certs: [
          { name: '学历证书', number: '10001202101010004', issueDate: '2021-06-30', expiryDate: '' },
          { name: '学位证书', number: '100012024010004', issueDate: '2024-06-30', expiryDate: '' },
          { name: '执业医师证书', number: '110101202201031234', issueDate: '2022-09-01', expiryDate: '2023-12-31' }
        ],
        authItems: ['细胞学诊断'],
        authExpiry: '2023-12-31',
        status: 'expired',
        entryDate: '2022-07-01',
        phone: '13800138004',
        email: 'zhaott@hospital.com'
      },
      {
        id: 5,
        name: '刘思远',
        gender: '男',
        birthMonth: '1998-06',
        code: 'P005',
        dept: '诊断科',
        position: '住院医师',
        post: '诊断医师',
        education: '本科',
        degree: '学士',
        school: '四川大学华西医学院',
        major: '临床医学',
        certs: [
          { name: '学历证书', number: '10001202301010005', issueDate: '2023-06-30', expiryDate: '' },
          { name: '学位证书', number: '106102023010005', issueDate: '2023-06-30', expiryDate: '' }
        ],
        authItems: [],
        authExpiry: '',
        status: 'training',
        entryDate: '2023-07-01',
        phone: '13800138005',
        email: 'liusy@hospital.com'
      },
      {
        id: 6,
        name: '陈丽华',
        gender: '女',
        birthMonth: '1985-08',
        code: 'P006',
        dept: '免疫组化',
        position: '副主任技师',
        post: '技术人员',
        education: '研究生',
        degree: '硕士',
        school: '中国医科大学',
        major: '临床检验诊断学',
        certs: [
          { name: '学历证书', number: '10001201001010006', issueDate: '2010-06-30', expiryDate: '' },
          { name: '学位证书', number: '100012013010006', issueDate: '2013-06-30', expiryDate: '' },
          { name: '聘任证书', number: '京卫聘字20160250', issueDate: '2016-08-01', expiryDate: '2027-12-31' }
        ],
        authItems: ['免疫组化判读', '制片', '染色'],
        authExpiry: '2027-12-31',
        status: 'active',
        entryDate: '2016-08-01',
        phone: '13800138006',
        email: 'chenlh@hospital.com'
      },
      {
        id: 7,
        name: '周小芳',
        gender: '女',
        birthMonth: '1992-11',
        code: 'P007',
        dept: '分子病理',
        position: '技师',
        post: '技术人员',
        education: '本科',
        degree: '学士',
        school: '南京医科大学',
        major: '医学检验技术',
        certs: [
          { name: '学历证书', number: '10001201501010007', issueDate: '2015-06-30', expiryDate: '' },
          { name: '学位证书', number: '103122015010007', issueDate: '2015-06-30', expiryDate: '' },
          { name: 'PCR上岗证', number: 'PCR2019BJ045', issueDate: '2019-11-10', expiryDate: '2024-11-09' }
        ],
        authItems: ['分子病理检测', '取材', '制片'],
        authExpiry: '2024-11-09',
        status: 'expiring',
        entryDate: '2020-01-15',
        phone: '13800138007',
        email: 'zhouxf@hospital.com'
      },
      {
        id: 8,
        name: '吴大海',
        gender: '男',
        birthMonth: '1980-02',
        code: 'P008',
        dept: '行政管理',
        position: '主任技师',
        post: '行政人员',
        education: '本科',
        degree: '学士',
        school: '北京大学医学部',
        major: '公共卫生管理',
        certs: [
          { name: '学历证书', number: '10001200201010008', issueDate: '2002-06-30', expiryDate: '' },
          { name: '学位证书', number: '100012002010008', issueDate: '2002-06-30', expiryDate: '' },
          { name: '聘任证书', number: '京卫聘字20100008', issueDate: '2010-09-01', expiryDate: '2028-12-31' }
        ],
        authItems: ['报告签发'],
        authExpiry: '2028-12-31',
        status: 'active',
        entryDate: '2010-09-01',
        phone: '13800138008',
        email: 'wudh@hospital.com'
      }
    ]
    saveMockData()
  }
}

// 保存MOCK数据
const saveMockData = () => {
  localStorage.setItem('mockPersonnel', JSON.stringify(mockPersonnel))
}

// 计算剩余天数
const getDaysUntil = (dateStr?: string): number => {
  if (!dateStr) return 9999
  const target = new Date(dateStr)
  const today = new Date()
  const diff = target.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// 初始化数据
initMockData()

export const PersonnelAPI = {
  // 获取人员列表
  async getList(params: PersonnelQueryParams = {}): Promise<ApiResponse<PageData<Personnel>>> {
    await mockDelay(200 + Math.random() * 300)

    let result = [...mockPersonnel]
    const { name, department, position, status, page = 1, size = 10 } = params

    // 筛选
    if (name) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(name.toLowerCase()) ||
        p.code.toLowerCase().includes(name.toLowerCase())
      )
    }
    if (department) result = result.filter(p => p.dept === department)
    if (position) result = result.filter(p => p.position === position)
    if (status) result = result.filter(p => p.status === status)

    // 分页
    const total = result.length
    const start = (page - 1) * size
    const pageData = result.slice(start, start + size)

    return {
      code: 200,
      message: 'success',
      data: {
        list: pageData,
        total,
        page,
        size
      }
    }
  },

  // 获取人员详情
  async getById(id: number): Promise<ApiResponse<Personnel>> {
    await mockDelay(200)
    const person = mockPersonnel.find(p => p.id === id)
    if (person) {
      return {
        code: 200,
        message: 'success',
        data: person
      }
    }
    return {
      code: 404,
      message: '人员不存在',
      data: null as unknown as Personnel
    }
  },

  // 获取在职人员
  async getActive(): Promise<ApiResponse<Personnel[]>> {
    await mockDelay(200)
    const active = mockPersonnel.filter(p => p.status === 'active')
    return {
      code: 200,
      message: 'success',
      data: active
    }
  },

  // 新增人员
  async create(data: Partial<PersonnelForm>): Promise<ApiResponse<Personnel>> {
    await mockDelay(300)

    // 计算状态
    let status: Personnel['status'] = 'active'
    if (!data.authItems || data.authItems.length === 0) {
      status = 'training'
    } else {
      let minCertDays = 9999
      data.certs?.forEach((cert: any) => {
        if (cert.expiryDate) {
          const days = getDaysUntil(cert.expiryDate)
          if (days < minCertDays) minCertDays = days
        }
      })
      const authDays = getDaysUntil(data.authExpiry)
      const minDays = Math.min(minCertDays, authDays)

      if (minDays < 0) status = 'expired'
      else if (minDays < 90) status = 'expiring'
    }

    const newPerson: Personnel = {
      ...data,
      id: Date.now(),
      status,
      entryDate: data.entryDate || new Date().toISOString().split('T')[0]
    } as Personnel

    mockPersonnel.push(newPerson)
    saveMockData()

    return {
      code: 201,
      message: '添加成功',
      data: newPerson
    }
  },

  // 更新人员
  async update(id: number, data: Partial<PersonnelForm>): Promise<ApiResponse<Personnel>> {
    await mockDelay(300)
    const idx = mockPersonnel.findIndex(p => p.id === id)
    if (idx >= 0) {
      // 计算状态
      let status: Personnel['status'] = 'active'
      if (!data.authItems || data.authItems.length === 0) {
        status = 'training'
      } else {
        let minCertDays = 9999
        data.certs?.forEach((cert: any) => {
          if (cert.expiryDate) {
            const days = getDaysUntil(cert.expiryDate)
            if (days < minCertDays) minCertDays = days
          }
        })
        const authDays = getDaysUntil(data.authExpiry)
        const minDays = Math.min(minCertDays, authDays)

        if (minDays < 0) status = 'expired'
        else if (minDays < 90) status = 'expiring'
      }

      mockPersonnel[idx] = { ...mockPersonnel[idx], ...data, status }
      saveMockData()

      return {
        code: 200,
        message: '更新成功',
        data: mockPersonnel[idx]
      }
    }
    return {
      code: 404,
      message: '人员不存在',
      data: null as unknown as Personnel
    }
  },

  // 删除人员
  async delete(id: number): Promise<ApiResponse<null>> {
    await mockDelay(200)
    const idx = mockPersonnel.findIndex(p => p.id === id)
    if (idx >= 0) {
      mockPersonnel.splice(idx, 1)
      saveMockData()
      return {
        code: 200,
        message: '删除成功',
        data: null
      }
    }
    return {
      code: 404,
      message: '人员不存在',
      data: null
    }
  }
}
