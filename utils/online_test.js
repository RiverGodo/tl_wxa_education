import api from './api'

// 获取图书在线测评
export function getOnlineTest(payload) {
  return api.post('api/v1.0/book/getOnlineTest', payload)
}
