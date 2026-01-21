var app = getApp();
import {
  getMyAllPoint,
  getSignInState,
  signIn
} from '../../utils/user_asset.js'
import {
  getMyFavCount,
  getMyBookCount
} from '../../utils/user_info.js'
import {
  dateFormat
} from '../../utils/util'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    assetsPoint: 0,
    myBookCount: 0,
    myFavCount: 0,
    table: [],
    is_show_sign: false,
    is_show_price: true
  },
  onLoad () {
    if (app.globalData.system === 'iOS') {
      this.setData({
        is_show_price: false
      })
    }
  },
  onShow: function() {
    let date = new Date()
    let year = date.getFullYear()
    let month = date.getMonth()
    let day = date.getDate()
    let week = date.getDay()
    switch (week) {
      case 0:
        week = '日';
        break;
      case 1:
        week = '一';
        break;
      case 2:
        week = '二';
        break;
      case 3:
        week = '三';
        break;
      case 4:
        week = '四';
        break;
      case 5:
        week = '五';
        break;
      case 6:
        week = '六';
        break;
    }
    this.setData({
      year,
      month: month+1,
      day,
      week
    })
    app.checkLogin().then(res => {
      this.init();
      this.handleGetSignInState()
    })
  },
  // 转发
  onShareAppMessage: function(menu) {
    return {
      title: '图书教育',
      path: '/pages/mine/index'
    }
  },
  init() {
    app.getUserInfoFunc((data, type) => {
      this.setData({
        userInfo: data
      })
    })

    getMyBookCount().then(res => {
        this.setData({
          myBookCount: res
        })
      })
      .catch(error => {
        Event.initShowToast(error, this);
      })
    getMyFavCount().then(res => {
        this.setData({
          myFavCount: res
        })
      })
      .catch(error => {
        Event.initShowToast(error, this);
      })
  },
  handleGotoOrderList() {
    app.globalData.url = 'https://m.tledu100.com/tlmall/order_list';
    wx.navigateTo({
      url: "../webViewPage/webViewPage?hasUrl=true"
    })
  },
  goCreditDetail() {
    wx.navigateTo({
      url: "/pages/creditDetail/index?type=score"
    })
  },
  goMoneyDetail() {
    wx.navigateTo({
      url: "/pages/creditDetail/index?type=money"
    })
  },
  handleGetSignInState() {
    getSignInState().then(res => {
      this.setData({
        step: res.step,
        table: res.table,
        today_has_signin: res.today_has_signin
      })
    }).catch(err => {
      Event.initShowToast(error, this);
    })
  },
  handleSignIn() {
    signIn().then(res => {
      this.setData({
        is_show_sign: true,
        title: res
      })
    }).catch(err => {
      Event.initShowToast(error, this);
    })
  },
  handleCloseSign () {
    this.setData({
      is_show_sign: false
    })
    this.handleGetSignInState()
  }
})