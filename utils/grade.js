import api from './api'

// 获取年级列表
export function getGradeList() {
  return api.post('api/v1.0/grade/getList')
}
