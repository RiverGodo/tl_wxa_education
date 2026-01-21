// pages/myOrder/myOrder.js
const app = getApp();

import {
  getMyOrderList
} from '../../utils/order.js'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    myOrderList: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.handleGetMyOrderList()
  },
  handleClickItem (e) {
    let order_id = e.currentTarget.dataset.item.order_id;
    wx.navigateTo({
      url: '../orderDetail/orderDetail?order_id=' + order_id
    })
  },
  handleGetMyOrderList () {
    getMyOrderList().then(res => {
      this.setData({
        myOrderList: res
      })
    })
  }
})