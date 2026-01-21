import api from './api'

// 获取个人信息
export function getUserInfo(){
  return api.post('api/v1.0/user_info/getUserInfo')
}

// 获取我的图书列表
export function getMyBookList(){
  return api.post('api/v1.0/user_book/getMyBookList')
}

// 获取我的课程列表
export function getMyCurriculumList() {
  return api.post('api/v1.0/user_book/getMyCurriculumList')
}

// 添加或取消收藏
export function addOrRemoveFav(payload){
  return api.post('api/v1.0/user_fav/addOrRemoveFav', payload)
}

// 获取我的收藏
export function getMyFav(){
  return api.post('api/v1.0/user_fav/getMyFav')
}

// 获取我的收藏
export function getMyFav_v2(){
  return api.post('api/v1.0/user_fav/getMyFav_v2')
}

// 设置个人信息
export function setUserInfo(payload){
  return api.post('api/v1.0/user_info/setUserInfo', payload)
}

// 小程序登录
export function wxLogin(payload){
  return api.post('api/v1.0/user/wxLogin', payload)
}

// 发送验证码
export function sendSmsCode(payload){
  return api.post('api/v1.0/user/sendSmsCode', payload)
}

// 绑定手机
export function bindPhone(payload){
  return api.post('api/v1.0/user/bindPhone', payload)
}

// 获取我的收藏数量（图书+资源）
export function getMyFavCount(){
  return api.post('api/v1.0/user_fav/getMyFavCount')
}

// 获取我的图书数量
export function getMyBookCount() {
  return api.post('api/v1.0/user_book/getMyBookAndFavCount')
}

// 获取用户学习进度
export function getStudyProgress(payload) {
  return api.post('api/v1.0/user_book/getStudyProgress', payload)
}

// 获取用户学分,学币明细
export function getPointLog(payload) {
  var url = 'api/v1.0/user/getPointLog';
  if (payload == '学币'){
    url = 'api/v1.0/user/getMoneyLog';
  }
  if (payload == '学分') {
    url = 'api/v1.0/user/getPointLog';
  }
  return api.post(url);
}