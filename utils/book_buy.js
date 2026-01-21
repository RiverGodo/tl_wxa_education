import api from './api'
// 立即报名
export function wx_buy(payload) {
  return api.post('api/v1.0/book/wxBuy', payload)
}

// 用户积分
export function user_point_info(payload) {
  return api.post('api/v1.0/book/getCanUsePointInfo', payload)
}

// 积分支付
export function point_buy(payload) {
  return api.post('api/v1.0/book/pointBuy', payload)
}

// 查询微信订单
export function wx_order(payload) {
  return api.post('api/v1.0/order/getWxOrder', payload)
}

// 免费的开始学习
export function set_free_buy(payload) {
  return api.post('api/v1.0/book/freeBuy', payload)
}

// 任何报名
export function mix_wx_buy(payload) {
  return api.post('api/v1.0/book/mixWxBuy', payload)
}
