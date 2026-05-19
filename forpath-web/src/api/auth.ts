/**
 * 认证 API
 */

import request from '@/utils/request'
import { storage } from '@/utils/storage'

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  user: {
    id: string
    username: string
    name: string
    role: string
    department?: string
    hospital: {
      id: string
      name: string
      code: string
    }
  }
}

export const authApi = {
  // 登录
  login(data: LoginParams) {
    return request.post<LoginResult>('/auth/login', data)
  },

  // 获取当前用户信息
  getMe() {
    return request.get('/auth/me')
  },

  // 登出（前端清除 token 即可）
  logout() {
    storage.remove('token')
    storage.remove('user')
  }
}
