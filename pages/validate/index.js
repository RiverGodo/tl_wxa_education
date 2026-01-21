import { old_verify, checkCodeValidity } from '../../utils/book_verify.js'
import * as Event from '../../utils/eventConfig.js'
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    code: '',
    isLoading: false,
    num: 1,
    initialPage: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.num = 1;

    if (!wx.getStorageSync('isVisited')) {
      this.setData({
        initialPage: true
      })
      wx.setStorage({
        key: "isVisited",
        data: true
      });
    }
  },
  // 转发
  onShareAppMessage: function (menu) {
    return {
      title: '图书教育',
      path: '/pages/validate/index'
    }
  },
  /**
   * 二维码扫描
   */
  hanldeCallCamera() {
    wx.scanCode({
      success: (res) => {
        var a = /m.tledu100.com/
        var b = /q?bid/
        if (a.test(res.result) && b.test(res.result)) {
          app.globalData.url = res.result;
          wx.navigateTo({
            url: '../bookDetail/index?book_id=' + res.result.substring(res.result.indexOf('=') + 1)
          })
        } else {
          Event.initShowToast('验证码格式不正确', this);
        }
      }
    })
  },
  handleGetInputValue(e) {
    this.setData({
      code: e.detail.value
    })
  },
  turningImg() {
    this.num++;

    if (this.num == 4) {
      this.setData({
        initialPage: false
      })
      this.num = 1;
    }

    this.setData({
      num: this.num
    })

  },
  searchContent() {
    Event.freeze(function () {
      wx.switchTab({
        url: '../index/index'
      })
    })
  },
  // 获取验证码
  handleGetInputValue(e) {
    this.setData({
      code: e.detail.value
    })
  },
  handleValidate() {
    if (this.data.code.split('').every(item => item == ' ')) {
      Event.initShowToast('请输入防伪码', this);
      return;
    }
    var re = new RegExp(/^[A-Za-z0-9]/);
    if (!re.test(this.data.code)) {
      Event.initShowToast('防伪码只能是数字或字母', this);
      return;
    }
    this.setData({
      isLoading: true
    })

    checkCodeValidity(this.data.code).then(res => {
      if (res) {
        wx.showToast({
          title: '该防伪码正确',
        })
      } else {
        Event.initShowToast('该防伪码不正确', this);
      }
      this.setData({
        isLoading: false
      })
    }).catch(error => {
      Event.initShowToast(error, this);
      this.setData({
        isLoading: false
      })
    })

  }
})
