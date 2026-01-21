// pages/orderDetail/orderDetail.js    
const app = getApp();
import {
  getMyOrderDetail
} from '../../utils/order.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    orderDetail: null,
    is_show_price: true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (app.globalData.system === 'iOS') {
      this.setData({
        is_show_price: false,
        order_id: options.order_id
      })
    } else {
      this.setData({
        is_show_price: true,
        order_id: options.order_id
      })
    }
    this.handleGetMyOrderDetail(options.order_id)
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
  handleGetMyOrderDetail(order_id) {
    getMyOrderDetail({
      order_id: order_id
    }).then(res => {
      this.setData({
        orderDetail: res
      })
    })
  }
})