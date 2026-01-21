
const server = "https://api.tledu100.com/bookex/"
const base = require('./base.js');
const app = getApp();
export default {
  post(url, payload = {}) {
    if (!payload.token) {
      payload = {
        ...payload,
        token: base.getToken()
      }
    }
    let index = 1
    return new Promise((resolve, reject) => {
      wx.request({
        url: server + url, //仅为示例，并非真实的接口地址
        method: "POST",
        data: payload,
        header: {
          'content-type': 'application/json' // 默认值
        },
        success: function (res) {
          if (res == false) {
            reject()
          };
          if(res.statusCode !== 200 && index != 1){
            wx.navigateTo({
              url: '../loadError/index',
            })
            return ;
          } else if (res.statusCode !== 200 && index == 1) {
            index++
            wx.showToast({
              title: '获取失败',
              icon: 'none',
              duration: 2000
            })
          }
          if (res.data.res_code == 1 || res.data.res_code == 2) {
            resolve(res.data.msg);
          } else if (res.data.res_code <= -900) {
            wx.showModal({
              title: '提示',
              content: res.data.msg,
              success: function (res) {
                if (res.confirm) {
                  wx.clearStorageSync();
                  wx.reLaunch({
                    url: '/pages/home/home'
                  });
                } else if (res.cancel) {
                  console.log('用户点击取消')
                }
              } 
            })
          } else {
            console.log('wx')
            reject(res.data.msg);
          }
        },
        fail: function (error) {
          if (wx.hideLoading) wx.hideLoading();
          wx.navigateTo({
            url: '../loadError/index',
          })
        }
      })
    })
  }
}