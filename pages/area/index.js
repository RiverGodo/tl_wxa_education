// var wxSortPickerView = require('../wxSortPickerView/wxSortPickerView.js')

import { setUserInfo } from '../../utils/user_info.js';
const app = getApp();
import * as Event from '../../utils/eventConfig.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    searchContent: '',
    cityList: app.globalData.cityList && app.globalData.cityList,
    city: '',
    searchList: [],
    isShowSearchResult: false,
    scrollHeight: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    //初始化
    this.setData({
      wxSortPickerData: app.globalData.cityList,
    })
  },
  onReady() {
    // 计算sortpicker的高度
    let that = this;
    wx.getSystemInfo({
      success: (res) => {
        if (wx.createSelectorQuery) {
          var query = wx.createSelectorQuery()
          query.select('.area-list').boundingClientRect(function (rect) {
            that.setData({
              scrollHeight: res.windowHeight - rect.top
            })
          }).exec();
        }
      }
    })
  },
  onShow() {
    Event.release()
  },
  //处理🉑接受点击返回的文字
  done: function (e) {
    clearTimeout(this.timer);
    app.globalData.userInfo.city_id = e.detail;
    // console.log('==>enter', e.detail)
    setUserInfo({
      city_id: e.detail
    }).then(res => {
      wx.showToast({
        title: '设置成功',
        icon: 'success',
        duration: 1000
      })

      var that = this;
      this.timer = setTimeout(function () {
        wx.navigateBack();
      }, 1000)
    })
      .catch(error => {
        Event.initShowToast(error, this)
      })
  },
  // 重置
  handleResetContent() {
    this.setData({
      searchContent: '',
      isShowSearchResult: false
    })
  },
  // 获取输入内容
  hanldeInput(e) {
    this.setData({
      isShowSearchResult: e.detail.value
    })

    setTimeout(() => {
      this.setData({
        searchList: app.globalData.cityList && app.globalData.cityList.filter(item => item.name.indexOf(e.detail.value) >= 0)
      })
    }, 600)
  },
  handleGetItem(e) {
    app.globalData.userInfo.city_id = e.currentTarget.dataset.item.city_id;

    setUserInfo({
      city_id: e.currentTarget.dataset.item.city_id
    }).then(res => {
      wx.showToast({
        title: '设置成功',
        icon: 'success',
        duration: 1000
      })
      this.setData({
        isShowSearchResult: false
      })
      setTimeout(function () {
        wx.navigateBack();
      }, 400)

    }, error => {
      console.error(error);
    })
  }
})