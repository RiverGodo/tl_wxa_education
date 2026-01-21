import api from './api'

// 获取图书评论列表
export function getCommentList(payload){
  return api.post('api/v1.0/book_comment/getCommentList', payload)
}

// 添加图书评论
export function addComment(payload){
  return new Promise((resolve, reject) => {
    api.post('api/v1.0/book_comment/msgSecCheck', payload).then(
      res => {
        resolve(api.post('api/v1.0/book_comment/addComment', payload))
      }, error => {
        reject("评论不合法，请重新评论")
      }
    )
  })
 
  
}
