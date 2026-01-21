// pages/exchange/exchange.js

// import ClickManager from '../../utils/clickManager.js';
// import ShareHelper from '../../utils/shareHelper.js';
// import * as api from '../../api/api.js';

import {
  getExByCode
} from '../../utils/book_verify.js'
import * as Event from '../../utils/eventConfig.js'
import { getUserInfo } from '../../utils/user_info.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    phone: "",
    code: "",
    sms: "",
    isLoading: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // ClickManager.release();
    getUserInfo().then(res => {
      this.setData({
        phone: res.phone
      })
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  },

  bindSmsInput(e) {
    this.setData({
      sms: e.detail.value
    })
  },

  bindPhoneInput(e) {
    this.setData({
      phone: e.detail.value
    })
  },

  bindCodeInput(e) {
    this.setData({
      code: e.detail.value
    })
  },

  exchange_sms() {
    if (this.data.phone.length != 11) {
      wx.showToast({
        title: '请输入11位手机号',
        icon: 'none',
        duration: 1000
      })
      return
    }
    // api.getSMS({
    //   phone: this.data.phone
    // })
    //   .then(res => {
    //     wx.showToast({
    //       title: '验证码发送成功',
    //       icon: 'success',
    //       duration: 1000
    //     })
    //   })
    //   .catch(error => {
    //     console.log(error);
    //   })
  },

  exchange_phone() {
    // api.getSignUpExByPhone({
    //   phone: this.data.phone,
    //   sms_code: this.data.sms
    // }).then(res => {
    //   wx.showToast({
    //     title: '兑换成功,前往我的专栏和我的文章查看',
    //     icon: 'success',
    //     duration: 1000
    //   })
    //   setTimeout(() => {
    //     wx.navigateBack()
    //   }, 1000)
    // })
    //   .catch(error => {
    //     wx.showToast({
    //       title: '兑换失败',
    //       icon: 'none',
    //       duration: 1000
    //     })
    //   })
  },

  exchange_code() {
    this.setData({
      isLoading: true
    })
    getExByCode({
      code: this.data.code,
    }).then(res => {
      wx.showToast({
        title: '兑换成功',
        icon: 'success',
        duration: 1500
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1000)
      this.setData({
        isLoading: false
      })
    })
      .catch(error => {
        this.setData({
          isLoading: false
        })
        wx.showToast({
          title: error,
          icon: 'none',
          duration: 1500
        })
      })
  }
})