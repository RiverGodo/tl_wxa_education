import api from './api'

// 获取我的全部消费点（普通+赠送）
export function getMyAllPoint() {
  return api.post('api/v1.0/user_asset/getMyAllPoint')
}
//领取9月联考学分
export function getPointFromLK9(){
  return api.post('api/v1.0/user/getPointFromLK9');
}
//领取9月联考学分
export function getPointFromLK9ById(payload) {
  return api.post('api/v1.0/user/getPointFromLK9ById', payload);
}
//获取可领取9月联考学分数量
export function canGetPointCountFromLK9() {
  return api.post('api/v1.0/user/canGetPointCountFromLK9');
}
//获取可领取9月联考学分列表
export function canGetPointListFromLK9() {
  return api.post('api/v1.0/user/canGetPointListFromLK9');
}
//获取签到状态
export function getSignInState() {
  return api.post('api/v1.0/user_sign_in/getSignInState');
}
//签到
export function signIn() {
  return api.post('api/v1.0/user_sign_in/signIn');
}