import api from './api'

// 获取城市列表
export function getList(){
  return api.post('api/v1.0/city/getList')
}


// 获取城市列表
export function getLevelList(payload){
  return api.post('api/v1.0/city/getLevel2List', payload)
}
