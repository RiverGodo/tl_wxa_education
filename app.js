//app.js
const app = getApp()
var base = require('utils/base.js')
import * as user from 'utils/user_info.js'
import {
  getList
} from 'utils/city.js'
import {
  getGradeList
} from 'utils/grade.js'
import * as subject from 'utils/subject.js'
import {
  getBookVersionYears
} from 'utils/book.js'
import {
  getBookList
} from 'utils/book.js'
App({
  onLaunch: function (options) {
    /**
     * author wsq
     * time 18.12.28
     * 强制更新小程序
     */
    const updateManager = wx.getUpdateManager()

    updateManager.onCheckForUpdate(function (res) {
      // 请求完新版本信息的回调
      console.log(res.hasUpdate)
    })
    updateManager.onUpdateReady(function () {
      wx.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否马上重启小程序？',
        success: function (res) {
          if (res.confirm) {
            // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
            updateManager.applyUpdate()
          }
        }
      })
    })

    updateManager.onUpdateFailed(function () {
      // 新的版本下载失败
      wx.showModal({
        title: '更新提示',
        content: '新版本下载失败',
        showCancel: false
      })
    })
    wx.getSystemInfo({
      success: res => {
        this.globalData.system = res.system.split(' ')[0]
      }
    })
    //跳转页面
    if (options.query.url && options.query.url != '') {
      setTimeout(function () {
        wx.navigateTo({
          url: options.query.url
        })
      }, 1000);
    }
  },
  checkLogin() {
    return new Promise((resolve, reject) => {
      if (!base.getToken()) {
        this.login().then(res => {
          resolve();
        })
      } else {
        if (this.globalData.grade_id === 1) {
          this.globalData.grade_id = 0;
        }
        resolve();
      }
    })
  },
  // 初始化，检测是否登录，返回各项初始数据
  isFinishInitData(cb) {
    this.checkLogin().then(res => {
      this.getBaseData(cb)
    })
  },
  getBaseData(cb){
    Promise.all(
      [
        this.handleQueryVersion(),
        this.getCityList(),
        this.getGradeListFunc(),
        this.handleQuerySubjects()
      ])
      .then(res => {
        if (cb && typeof cb === 'function') {
          cb()
        }
      })

  },
  // 获取学科
  handleQuerySubjects() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.subjects) {
        subject.getList().then(res => {
          this.globalData.subjects = res.map(item => {
            item.isSelect = false;
            return item
          })
          resolve()
        })
      } else {
        resolve();
      }
    })
  },
  getCityList() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.cityList) {
        getList().then(res => {
          this.globalData.cityList = res;
          resolve();
        })
      } else {
        resolve()
      }
    })
  },
  // 获取图书版本年份列表
  handleQueryVersion() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.versions) {
        getBookVersionYears().then(res => {
          this.globalData.versions = res
          resolve()
        })
      } else {
        resolve();
      }
    });
  },
  // 获取年级
  getGradeListFunc() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.gradeList) {
        getGradeList().then(res => {
          this.globalData.gradeList = res
          resolve()
        })
      } else {
        resolve()
      }
    })
  },
  getUserInfoFunc: function (cb) {
    var that = this
    if (Object.keys(that.globalData.userInfo).length > 0) {
      typeof cb == "function" && cb(that.globalData.userInfo)
    } else {
      //获取系统用户信息
      user.getUserInfo().then(userInfo => {
        //2018.9.30 lesnli 去掉进入小程序弹窗
        // if (userInfo.user_type == 0) {
        //   wx.navigateTo({
        //     url: '/pages/basicUserInfo/index'
        //   })
        //   return;
        // }
        that.globalData.userInfo = userInfo;
        typeof cb == "function" && cb(that.globalData.userInfo) 
      });
    }
  },
  login: function (callback) {
    console.log(111)
    return new Promise((resolve, reject) => {
      wx.login({
        
        success: (wx_login_res) => {
          
          wx.getUserInfo({
           
            success: (wx_user_info_res) => {
              // console.log(JSON.stringify({
              //   ...wx_user_info_res,
              //   code: wx_login_res.code,
              //   minp_type: "tljy"
              // }))
              // return;
              user.wxLogin({
                ...wx_user_info_res,
                code: wx_login_res.code,
                minp_type: "tljy"
              }).then(login_res => {                             
                base.saveToken(login_res.token);
                this.getUserInfoFunc()
                this.globalData.grade_id = login_res.is_need_show_baseInfo
                resolve()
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
    })
  },
  globalData: {
    userInfo: {},
    system: null,
    cityList: null,
    token: null,
    clickOnly: true,
    versions: null,
    grade_id: 0,
    subjects: null,
    url: '',
    gradeList: null,
    noLoading: false,
    initCallback: null,
    socketConnectFail: false   // 断线重连
  }
})