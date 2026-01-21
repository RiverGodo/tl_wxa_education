import api from './api'

// 领取优惠券
export function obtainCoupon(options) {
  return api.post('api/v1.0/coupon/obtainCoupon', options)
}

// 优惠券列表
export function getCouponListOfBook(options) {
  return api.post('api/v1.0/coupon/getCouponListOfBook', options)
}

// 我的优惠券列表
export function getMyCouponList(options) {
  return api.post('api/v1.0/coupon/getMyCoupon', options)
}