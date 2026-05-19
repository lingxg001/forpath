/**
 * 客户要求管理 API - 合同评审
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 合同评审查询参数
export interface ContractReviewQuery {
  keyword?: string
  status?: string
  contractType?: string
  page?: number
  size?: number
}

// 合同评审表单
export interface ContractReviewForm {
  id?: string
  contractNo: string
  projectName: string
  customerName: string
  contactPerson?: string
  contactPhone?: string
  contactEmail?: string
  contractType: string
  amount: number
  submitDate: string
  startDate?: string
  endDate?: string
  reviewer?: string
  status?: string
  testRequirements?: string
  reviewComments?: string
  remarks?: string
}

/**
 * 获取合同评审列表
 */
export function getContractReviewList(params?: ContractReviewQuery) {
  return request.get('/internal/customer-requirements', { params })
}

/**
 * 获取合同评审统计
 */
export function getContractReviewStatistics() {
  return request.get('/internal/customer-requirements/statistics')
}

/**
 * 获取合同评审详情
 */
export function getContractReviewById(id: string) {
  return request.get(`/internal/customer-requirements/${id}`)
}

/**
 * 创建合同评审
 */
export function createContractReview(data: ContractReviewForm) {
  return request.post('/internal/customer-requirements', data)
}

/**
 * 更新合同评审
 */
export function updateContractReview(id: string, data: ContractReviewForm) {
  return request.put(`/internal/customer-requirements/${id}`, data)
}

/**
 * 删除合同评审
 */
export function deleteContractReview(id: string) {
  return request.delete(`/internal/customer-requirements/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const contractReviewApi = {
  getList: async (params?: ContractReviewQuery) => {
    const res: any = await getContractReviewList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        contractNo: item.contractNo,
        projectName: item.projectName,
        customerName: item.customerName,
        contactPerson: item.contactPerson || '',
        contactPhone: item.contactPhone || '',
        contactEmail: item.contactEmail || '',
        contractType: mapContractTypeToFrontend(item.contractType),
        amount: item.amount || 0,
        submitDate: item.submitDate?.split('T')[0] || '',
        startDate: item.startDate?.split('T')[0] || '',
        endDate: item.endDate?.split('T')[0] || '',
        reviewer: item.reviewer || '',
        status: mapStatusToFrontend(item.status),
        testRequirements: item.testRequirements || '',
        reviewComments: item.reviewComments || '',
        remarks: item.remarks || '',
        createTime: item.createdAt,
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getContractReviewStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        pending: res.data.pending || 0,
        approved: res.data.approved || 0,
        rejected: res.data.rejected || 0,
      }
    }
    return { total: 0, pending: 0, approved: 0, rejected: 0 }
  },

  search: async (form: any) => {
    const res: any = await getContractReviewList({
      keyword: form.keyword,
      status: form.status,
      contractType: form.contractType,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        contractNo: item.contractNo,
        projectName: item.projectName,
        customerName: item.customerName,
        contactPerson: item.contactPerson || '',
        contactPhone: item.contactPhone || '',
        contactEmail: item.contactEmail || '',
        contractType: mapContractTypeToFrontend(item.contractType),
        amount: item.amount || 0,
        submitDate: item.submitDate?.split('T')[0] || '',
        startDate: item.startDate?.split('T')[0] || '',
        endDate: item.endDate?.split('T')[0] || '',
        reviewer: item.reviewer || '',
        status: mapStatusToFrontend(item.status),
        testRequirements: item.testRequirements || '',
        reviewComments: item.reviewComments || '',
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      status: mapStatusToBackend(data.status),
      contractType: mapContractTypeToBackend(data.contractType),
    }
    if (data.id) {
      return updateContractReview(data.id, backendData)
    }
    return createContractReview(backendData)
  },

  delete: deleteContractReview,
}

// ==================== 数据映射函数 ====================

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    pending: 'PENDING',
    in_review: 'IN_REVIEW',
    approved: 'APPROVED',
    rejected: 'REJECTED',
    cancelled: 'CANCELLED',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'pending',
    IN_REVIEW: 'in_review',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    CANCELLED: 'cancelled',
  }
  return map[status] || status
}

function mapContractTypeToFrontend(type: string): string {
  const map: Record<string, string> = {
    routine: 'ROUTINE',
    special: 'SPECIAL',
    referral: 'REFERRAL',
    research: 'RESEARCH',
  }
  return map[type] || type
}

function mapContractTypeToBackend(type: string): string {
  const map: Record<string, string> = {
    ROUTINE: 'routine',
    SPECIAL: 'special',
    REFERRAL: 'referral',
    RESEARCH: 'research',
  }
  return map[type] || type
}
