import api from './api'

// 获取图书资源列表
export function getBookResourceList(payload) {
  return api.post('api/v1.0/book/getBookResourceList', payload)
}

// 获取课程资源列表
export function getCurriculumResourceList(payload) {
  return api.post('api/v1.0/book/getCurriculumResourceList', payload)
}
