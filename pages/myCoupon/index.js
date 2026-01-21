// pages/coupon/index.js
import { getMyCouponList } from '../../utils/coupon.js'
import {
  dateFormat
} from '../../utils/util'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    is_get_coupon: 3
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.setData({
      is_get_coupon: 3
    })
    this.handleGetMyCouponListFunc()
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
  handleGetMyCouponListFunc () {
    getMyCouponList().then(res => {
      res.forEach(item => {
        item.start_date = dateFormat(item.start_date, 'YYYY/MM/DD')
        item.end_date = dateFormat(item.end_date, 'YYYY/MM/DD')
      })
      this.setData({
        myCouponList: res
      })
    })
  } 
})