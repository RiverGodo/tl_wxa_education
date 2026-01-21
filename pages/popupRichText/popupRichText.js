// pages/wxBuy/wxBuy.js
const app = getApp();
import {
  getBannerList
} from '../../utils/banner.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    origin:"图书教育微信小程序"
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    let user_info = app.globalData.userInfo;
    this.setData({
      nickname:user_info.nickname||"",
      avatar_url:user_info.avatar_url||""
    })
    this.getBannerDeatil(options.banner_id)
  },
  getBannerDeatil(_banner_id){
    getBannerList({banner_id:_banner_id}).then(res => {
      let data = res[0]
      if(data.content){
        data.content = data.content.replace(/<img/gi, '<img style="width:100%;vertical-align: middle;height:auto;dispaly:block;" ')
      }
      wx.setNavigationBarTitle({
        title: data.name
      })
      this.setData({
        nodes: data
      })
    })
  }
  

})