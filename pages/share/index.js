// pages/share/index.js
import {
  getShareInfo
} from '../../utils/book.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    screenWidth: '',
    screenHeight:''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    wx.showLoading({
      title: '加载中',
    })
    this.setData({
      book_id: options.book_id
    })
    wx.getSystemInfo({
      success: res => {
        this.setData({
          screenWidth: res.screenWidth,
          screenHeight: res.screenHeight
        })
      }
    })
    this.getShareInfoFunc().then(res => {
      this.handleSaveImg()
    })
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
  handleSaveImg() {
    return new Promise((resolve, reject) => {
      let that = this;
      let unit = that.data.screenWidth / 375
      let path1 = "../../icons/share-bg.jpg"
      let path2 = "../../icons/img-bg.png"
      let img_url = this.data.img_url
      let qrcode_url = this.data.qrcode_url
      let title1 = this.data.title.substring(0,17);
      let title2 = this.data.title.substring(17);
      let context = wx.createCanvasContext('shareCanvas')
      this.openSetting()
      context.drawImage(path1, 0, 0, unit * 375, unit*570)
      context.setFontSize(unit * 20)
      context.setFillStyle("#fff")
      context.fillText(title1, unit * 38, unit * 305)
      context.fillText(title2, unit * 38, unit * 335)
      context.drawImage(img_url, unit * 40, unit * 97, unit * 296, unit*170)
      context.drawImage(qrcode_url, unit * 120, unit * 380, unit * 120, unit*120)
      context.drawImage(path2, unit * 38, unit * 95, unit * 300, unit*174)
      //把画板内容绘制成图片，并回调 画板图片路径
      context.draw(false, function () {
        wx.canvasToTempFilePath({
          x: 0,
          y: 0,
          width: unit * 375,
          height: unit*570,
          destWidth: unit * 1800,
          destHeight: unit * 3200,
          canvasId: 'shareCanvas',
          success: function (res) {
            that.setData({
              shareImgPath: res.tempFilePath,
            })
            wx.hideLoading()
            if (!res.tempFilePath) {
              wx.showModal({
                title: '提示',
                content: '图片绘制中，请稍后重试',
                showCancel: false
              })
            }
            resolve()
          },
          fail: function (err) {
            reject()
          }
        })
      })
    })
  },
  saveImageToPhotosAlbum() {
    //画板路径保存成功后，调用方法吧图片保存到用户相册
    wx.saveImageToPhotosAlbum({
      filePath: this.data.shareImgPath,
      //保存成功失败之后，都要隐藏画板，否则影响界面显示。
      success: (res) => {
        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000
        })
        setTimeout(() => {
          wx.navigateBack({
            delta: 1
          })
        }, 500)
      },
      fail: (err) => {
        wx.showToast({
          title: '保存失败',
          icon: 'none',
          duration: 2000
        })
        setTimeout(() => {
          wx.navigateBack({
            delta: 1
          })
        }, 500)
      }
    })
  },
  openSetting() {
    console.log(wx.getUserInfo)
    if (!wx.getUserInfo) {
      console.log(1)
      wx.getSetting({
        success(res) {
          if (!res.authSetting['scope.writePhotosAlbum']) {
            wx.openSetting({
              success(res) {
                wx.navigateBack({
                  delta: 1
                })
              }
            })
          }
        }
      })
    }
  },
  getShareInfoFunc () {
    return new Promise ((resolve,reject) => {
      let that = this
      getShareInfo({
        book_id: this.data.book_id
      }).then(res => {
        console.log(res)
        this.setData({
          title: res.title
        })
        wx.downloadFile({
          url: res.qrcode_url,
          success: function (qr_res) {
            // 只要服务器有响应数据，就会把响应内容写入文件并进入 success 回调，业务需要自行判断是否下载到了想要的内容
            if (qr_res.statusCode === 200) {
              that.setData({
                qrcode_url: qr_res.tempFilePath
              })
              wx.downloadFile({
                url: res.img_url,
                success: function (img_res) {
                  // 只要服务器有响应数据，就会把响应内容写入文件并进入 success 回调，业务需要自行判断是否下载到了想要的内容
                  if (img_res.statusCode === 200) {
                    that.setData({
                      img_url: img_res.tempFilePath
                    })
                    resolve()
                  }
                },
                fail: function (img_err) {
                  reject()
                }
              })
            }
          },
          fail: function (qr_err) {
            reject()
          }
        })
      }).catch(err => {
        reject()
      })
    })
  }
})