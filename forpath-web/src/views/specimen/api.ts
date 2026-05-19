import request from '@/utils/request'

// 获取样本列表
export function getSpecimenList(params: {
  keyword?: string
  specimenType?: string
  status?: string
  page?: number
  size?: number
}) {
  return request({
    url: '/internal/specimens',
    method: 'get',
    params
  })
}

// 获取样本统计
export function getSpecimenStatistics() {
  return request({
    url: '/internal/specimens/statistics',
    method: 'get'
  })
}

// 创建样本
export function createSpecimen(data: any) {
  return request({
    url: '/internal/specimens',
    method: 'post',
    data
  })
}

// 更新样本
export function updateSpecimen(id: string, data: any) {
  return request({
    url: `/internal/specimens/${id}`,
    method: 'put',
    data
  })
}

// 删除样本
export function deleteSpecimen(id: string) {
  return request({
    url: `/internal/specimens/${id}`,
    method: 'delete'
  })
}
