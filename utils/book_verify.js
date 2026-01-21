import api from './api'

// 旧版验证图书
export function old_verify(payload) {
  return api.post('api/v1.0/book_verify/bookVerifyOld', payload)
}

// 新版验证图书By小程序内部扫码
export function bookVerifyByWxLP(payload) {
  return api.post('api/v1.0/book_verify/bookVerifyByWxLP', payload)
}

// 新版验证图书By其他扫码
export function bookVerifyByScanQR(payload) {
  return api.post('api/v1.0/book_verify/bookVerifyByScanQR', payload)
}

// 新版验证图书By其他扫码绑定手机号
export function bookVerifyBindPhone(payload) {
  return api.post('api/v1.0/book_verify/bookVerifyBindPhone', payload)
}

// 验证防伪码
export function checkCodeValidity(payload) {
  return api.post('api/v1.0/book_verify/checkCodeValidity', { code: payload })
}

// 兑换
export function getExByCode(payload) {
  return api.post('api/v1.0/book_verify/getExByCode', payload)
}