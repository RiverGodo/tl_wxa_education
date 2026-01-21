import {
  bindPhone,
  sendSmsCode
} from '../../utils/user_info.js'
var app = getApp();
import * as Event from '../../utils/eventConfig.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isLoading: false,
    isLoadingSend: false,
    phone: '',
    smsCode: '',
    exchange: '',
    sms: '获取验证码',
    is_btn_hover: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    app.getUserInfoFunc((data, type) => {
      this.setData({
        phone: data.phone,
        exchange: options.exchange ? options.exchange : ''
      })
    })
  },
  onShow() {
    Event.release()
  },
  // 绑定手机号
  handleSubmit() {
    if (this.data.phone && this.data.phone.length != 11) {
      wx.showToast({
        title: '请输入11位手机号',
        icon: 'success',
        duration: 1000
      })
      return;
    }
    if (this.data.smsCode && this.data.smsCode.split('').every(item => item == ' ')) {
      wx.showToast({
        title: '请输入验证码',
        icon: 'success',
        duration: 1000
      })
      return;
    }
    this.setData({
      isLoading: true
    })
    bindPhone({
      phone: this.data.phone,
      sms_code: this.data.smsCode
    }).then(res => {
      wx.showToast({
        title: '绑定成功',
        icon: 'success',
        duration: 1000,
        success: () => {
          if (this.data.exchange != '') {
            wx.navigateBack({
              delta: 1
            });
          }
        }
      })
      app.globalData.userInfo.phone = this.data.phone;
      this.setData({
        isLoading: false
      })
      if (this.data.exchange == '') {
        setTimeout(_ => {
          wx.navigateBack()
        }, 500)
      }
    }, error => {
      this.setData({
        isLoading: false
      })
      Event.initShowToast(error, this);
    })
  },
  handleInputPhone(e) {
    this.setData({
      phone: e.detail.value
    })
  },
  handleInputSmsCode(e) {
    this.setData({
      smsCode: e.detail.value
    })
  },
  handleSendMessage() {
    this.setData({
      isLoadingSend: true
    })
    var that = this;
    sendSmsCode({
      phone: this.data.phone
    }).then(res => {
      var i = 60;
      var timeId = setInterval(function () {
        i--;
        that.setData({
          sms: '重新发送' + i,
          is_btn_hover: true
        })
        if (i == 0) {
          clearInterval(timeId);
          that.setData({
            sms: '获取验证码',
            is_btn_hover: false
          })
        }
      }, 1000);
      this.setData({
        sms: '重新发送' + i,
        is_btn_hover: true
      })
      wx.showToast({
        title: '验证码发送成功',
        icon: 'success',
        duration: 1000
      })
      this.setData({
        isLoadingSend: false
      })
    }, error => {
      console.log(error);
      this.setData({
        isLoadingSend: false
      })
      Event.initShowToast(error, this);
    })
  }
})