import api from './api'

// 获取我的订单
export function getMyOrderList() {
  return api.post('api/v1.0/order/getMyOrderList')
}

// 获取我的订单详情
export function getMyOrderDetail(payload) {
  return api.post('api/v1.0/order/getOrderDetail',payload)
}