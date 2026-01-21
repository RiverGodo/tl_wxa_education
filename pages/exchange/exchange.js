// pages/exchange/exchange.js

// import ClickManager from '../../utils/clickManager.js';
// import ShareHelper from '../../utils/shareHelper.js';
// import * as api from '../../api/api.js';

import {
  getExByCode
} from '../../utils/book_verify.js'
import * as Event from '../../utils/eventConfig.js'
import * as user from '../../utils/user_info.js'
import * as base from '../../utils/base.js'
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    phone: "",
    code: "",
    sms: "",
    is_show_success: false,
    exchange_info: {},
    is_show_checkbox: false,
    isLoading: false,
    code: '',
    is_show_need_auth: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    // 接收图书版本、年级、学科、城市
    // app.isFinishInitData(() => {
    // })
    if (options.o) {
      this.setData({
        is_show_home: true
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function() {
    // ClickManager.release();
    if (base.getToken() == '') {
      this.setData({
        is_show_need_auth: true
      })
    } else {
      user.getUserInfo().then(res => {
        this.setData({
          phone: res.phone
        })
      })
    }
    this.init()
  },

  init () {
    let that = this;
    wx.getClipboardData({
      success(res) {
        if (res.data.length == 10) {
          that.setData({
            code: res.data
          })
        }
      }
    })
  },
  bindCodeInput(e) {
    this.setData({
      code: e.detail.value
    })
  },

  exchange_code() {
    this.setData({
      isLoading: true
    })
    let that = this;
    wx.request({
      url: 'https://api.tledu100.com/bookex/api/v1.0/book_verify/getExByCode', //仅为示例，并非真实的接口地址
      method: "POST",
      data: {
        code: this.data.code,
        token: base.getToken()
      },
      header: {
        'content-type': 'application/json' // 默认值
      },
      success: function (res) {
        let data = res.data;
        let res_data = data.msg
        
        if (data.res_code == 1) {
          if (res_data.type == 0) {
            wx.showToast({
              title: '您已成功兑换过此内容',
              icon: 'success',
              duration: 1500,
              success: function () {
                setTimeout(function () {
                  wx.navigateBack()
                },500)
              }
            })
            return;
          }
          if (res_data.type == 2 && res_data.content_count > 1) {
            that.setData({
              is_show_checkbox: true
            })
          } 
          
          if (res_data.content_count == res_data.options.length) {
            res_data.options.forEach(item => {
              item.checked = true
            })
          }
          that.setData({
            exchange_info: res_data,
            isLoading: false,
            is_show_success: true
          })
        } else if (data.res_code < -900) {
          console.log(data.res_code < -900)
          that.setData({
            isLoading: false,
            is_show_need_auth: true
          })
        } else {
          that.setData({
            isLoading: false
          })
          wx.showToast({
            title: data.msg,
            icon: 'none',
            duration: 1500
          })
        }
      }
    })
  },
  checkLogin () {
    wx.login({
      success: (wx_login_res) => {
        console.log(11)
        wx.getUserInfo({
          success: (wx_user_info_res) => {
            console.log(JSON.stringify({
              ...wx_user_info_res,
              code: wx_login_res.code,
              minp_type: "tljy"
            }))
            // return;
            user.wxLogin({
              ...wx_user_info_res,
              code: wx_login_res.code,
              minp_type: "tljy"
            }).then(login_res => {
              base.saveToken(login_res.token);
              app.getUserInfoFunc()
              app.globalData.grade_id = login_res.is_need_show_baseInfo
            })
              .catch(error => {
                wx.showModal({
                  title: '提示',
                  showCancel: false,
                  content: `${error},请稍后再试！`
                })
              })
          },
          fail: (error) => {
            if (wx.getSetting) {
              wx.getSetting({
                success: (res) => {
                  if (!res.authSetting['scope.userInfo']) {
                    wx.navigateTo({
                      url: '/pages/needAuth/index',
                    })
                  }
                }
              })
            }
          }
        })
      },
      fail: (error) => {
        wx.navigateTo({
          url: '/pages/loadError/index',
        })
      }
    })
  },
  handleGetUserInfo () {
    this.checkLogin()
    this.setData({
      is_show_need_auth: false
    })
  }
})