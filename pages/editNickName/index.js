import { setUserInfo } from '../../utils/user_info.js';
var app = getApp();
import * as Event from '../../utils/eventConfig.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    nickName: '',
    isLoading: false  
  },

  onLoad(){
    this.setData({
      nickName: app.globalData.userInfo.nickname
    })
  },
  onShow(){
    Event.release()
  },
  // 获取输入信息
  handleGetInputValue(e){
    this.setData({
      nickName: e.detail.value
    })
  },
  // 提交
  handleSubmit(){
    this.setData({
      isLoading: true
    });

    setUserInfo({
      nickname: this.data.nickName
    }).then(res => {
      wx.showToast({
        title: '设置成功',
        icon: 'success',
        duration: 1000
      })
      app.globalData.userInfo.nickname = this.data.nickName;
      this.setData({
        isLoading: false
      })
      setTimeout(_ => {
        wx.navigateBack()
      }, 500)
    }, error => {
      Event.initShowToast(error, this);
      this.setData({
        isLoading: false
      })
    })
  }
})