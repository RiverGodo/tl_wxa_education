import {
  setResourceDownloadLog,
  sendResourceFromEmail
} from '../../utils/book.js'
import * as Event from '../../utils/eventConfig.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    downloadUrl: '',
    resource_id: '',
    is_show_email: false,
    email: ""
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.setData({
      downloadUrl: decodeURIComponent(options.download_url),
      resTypeName: decodeURIComponent(options.res_type_name),
      bookTitle: decodeURIComponent(options.book_title),
      resName: decodeURIComponent(options.res_name),
      resource_id: options.resource_id
    })
  },
  bindCodeInput(e) {
    this.setData({
      email: e.detail.value
    })
  },
  exchange_code() {
    if (!(/^[a-zA-Z0-9_.-]+@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z0-9]{2,6}$/.test(this.data.email))) {
      wx.showToast({
        title: '邮箱输入有误',
        duration: 1500,
        icon: 'none'
      });
      return false;
    }
    wx.showLoading({
      title: "发送中..."
    })
    //记录日志
    setResourceDownloadLog({
      token: wx.getStorageSync('token'),
      resource_id: this.data.resource_id
    }).then(res => {
      console.log(res)
    }).catch(err => {
      Event.initShowToast(err, this);
    })
    sendResourceFromEmail({
      email: this.data.email,
      resource_url: this.data.downloadUrl,
      book_title: this.data.bookTitle,
      res_name: this.data.resName,
      res_type_name: this.data.resTypeName
    }).then(res => {
      let that = this
      wx.showToast({
        title: '发送成功',
        icon: 'success',
        duration: 2500,
        success: function () {
          wx.setStorageSync("email",that.data.email)
          that.setData({
            is_show_email: false
          })
        }
      })
    })
      .catch(error => {
        this.setData({
          is_show_email: false
        })
        wx.showToast({
          title: error,
          icon: 'none',
          duration: 2000
        })
      })
  },
  //邮箱弹框
  handleEmail() {
    let mail =wx.getStorageSync('email')
    this.setData({
      is_show_email: true,
      email:mail||""
    })
  },
  handleExchangeClose() {
    this.setData({
      is_show_email: false
    })
  },
  // 复制到粘贴板
  handleSetClipboard() {
    setResourceDownloadLog({
      token: wx.getStorageSync('token'),
      resource_id: this.data.resource_id
    }).then(res => {
      console.log(res)
    }).catch(err => {
      Event.initShowToast(err, this);
    })
    if (wx.setClipboardData) {
      wx.setClipboardData({
        data: this.data.downloadUrl,
        success: function (res) {
          wx.showToast({
            title: '复制成功!',
            icon: 'succes',
            duration: 1000,
            mask: true
          })
        }
      })
    }
  }
})