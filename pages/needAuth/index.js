const app = getApp();

Page({
  data: {
    url: ''
  },
  onShow: function() {
    let pages = getCurrentPages()
    console.log(pages)
    let url = '';
    if (pages[0].options.scene) {
      url = '?'+decodeURIComponent(pages[0].options.scene)
    } else {
      for (let b in pages[0].options) {
        url += (b + '=' + pages[0].options[b]+'&')
      }
    }
    this.setData({
      url: '/'+pages[0].route + url
    })
    if (wx.showLoading) {
      wx.showLoading({
        title: '请稍等',
      })
    }
    setTimeout(() => {
      if (wx.hideLoading) wx.hideLoading();
    }, 500)
  },
  handleSetting: function() {
    wx.openSetting({
      success: (res) => {
        if (res.authSetting["scope.userInfo"]) {
          setTimeout(function() {
            wx.reLaunch({
              url: '/pages/index/index'
            })
          }, 200)
        }
      }
    })
  },
  handleGetUserInfo: function(data) {
    setTimeout(() => {
      wx.reLaunch({
        url: this.data.url
      })
    }, 200)
  }
})