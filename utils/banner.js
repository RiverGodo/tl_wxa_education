import api from './api'

// 获取图书分类列表
export function getBannerList(payload) {
  return api.post('api/v1.0/banner/getBannerList',payload)
}
