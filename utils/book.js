import api from './api'

// 获取图书分类列表
export function getBookCategory() {
  return api.post('api/v1.0/book/getBookCategory')
}

// 获取图书版本年份列表
export function getBookVersionYears() {
  return api.post('api/v1.0/book/getBookVersionYears')
}

// 获取图书列表
export function getBookList(payload) {
  return api.post('api/v1.0/book/getBookList', payload)
}

// 获取图书列表
export function getCurriculumList(payload) {
  return api.post('api/v1.0/book/getCurriculumList', payload)
}

// 获取图书详情
export function getBookDetail(payload){
  return api.post('api/v1.0/book/getBookDetail', payload)
}

export function getBookDetail_2(payload) {
  return api.post('api/v1.0/book/getBookDetail_2', payload)
}

// 获取图书资源详情
export function getBookResourceDetail(payload){
  return api.post('api/v1.0/book/getBookResourceDetail', payload)
}

// 获取图书资源详情
export function getBookResourceByType(payload){
  return api.post('api/v1.0/book/getResourceByType', payload)
}

// 根据resourse_id获取资源详情
export function getBookSourceDetail(payload){
  return api.post('api/v1.0/user_fav/getBookSourceDetail', payload)
}

// 添加图书在线测评日志
export function addOnlineTestLog(payload){
  return api.post('api/v1.0/book/addOnlineTestLog', payload)
}

// 获取问题列表
export function getQuestionList(payload){
  return api.post('api/v1.0/feedback/getQuestionList', payload)
}

// 提交问卷结果
export function submitAnswer(payload){
  return api.post('api/v1.0/feedback/submitAnswer', payload)
}

// 抽奖
export function luckDraw(payload){
  return api.post('api/v1.0/feedback/luckDraw', payload)
}

// 是否答题和抽奖
export function isAnswerAndDraw(payload){
  return api.post('api/v1.0/feedback/isAnswerAndDraw', payload)
}

// 领取奖品
export function getMyReward(payload){
  return api.post('api/v1.0/feedback/getMyReward', payload)
}

// 检查资源可用性
export function checkResourcePermission(payload) {
  return api.post('api/v1.0/book/checkResourcePermission', payload)
}

// 预约
export function preBuy(payload){
  return api.post('api/v1.0/book/preBuy', {
    ...payload,
    minp_type:'tljy'
  })
}

// 获取聊天
export function getChatList(payload) {
  return api.post('api/v1.0/book_chat/getChatList', payload)
}

// 设置聊天
export function setChat(payload) {
  return api.post('api/v1.0/book_chat/setChatLog', payload)
}

// 添加阅读日志
export function setResourceReadLog (payload) {
  return api.post('api/v1.0/book/setResourceReadLog',payload)
}

// 添加下载日志
export function setResourceDownloadLog(payload) {
  return api.post('api/v1.0/book/setResourceDownloadLog', payload)
}
// 发送邮件
export function sendResourceFromEmail(payload) {
  return api.post('api/v1.0/book/sendResourceFromEmail', payload)
}
// 老师推荐
export function getBookCommendList(payload) {
  return api.post('api/v1.0/book/getBookCommendList', payload)
}

// 分享信息
export function getShareInfo(payload) {
  return api.post('api/v1.0/book/getShareInfo', payload)
}

// 日志
export function setTljyWxaLog(payload) {
  return api.post('api/v1.0/logs/setTljyWxaLog', payload)
}
