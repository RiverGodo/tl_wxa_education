import api from './api'

// 获取学科列表
export function getList(){
  return api.post('api/v1.0/subject/getList')
}