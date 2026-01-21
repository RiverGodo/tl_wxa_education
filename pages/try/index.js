var app = getApp();

import {
  addOrRemoveFav
} from '../../utils/user_info.js'
import {
  getBookResourceDetail,
  getBookSourceDetail
} from '../../utils/book.js'
import {
  formatTime
} from '../../utils/util.js'

import * as Event from '../../utils/eventConfig.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    first_time: 0, //首次加载
    progressPX: 0,
    dragX: 0,
    progressWidth: 0,
    isShowPlay: true,
    isChangeProgress: false,
    duration: '0:00',
    currentTime: '0:00',
    duration_s: 0,
    currentTime_s: 0,
    progress: 0,
    pageName: '',
    url: '',
    runRewind: true,
    runFast: true,
    detail: null,
    resource_id: '',
    is_fav: false,
    isGetDuration: false,
    isShowMessage: false,
    canControl: false,
    is_show_down: true,
    backgroundAudioManager: {}
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    
    console.log(options)
    let that = this;
    // 页面常亮
    wx.setKeepScreenOn({
      keepScreenOn: true
    })
    //获取页面宽度
    wx.getSystemInfo({
      success: function (res) {
        that.setData({
          progressWidth: res.windowWidth - 110
        })
      }
    });
    // 设置头部Title
    wx.setNavigationBarTitle({
      title: options.page_name
    })
    app.checkLogin().then(_ => {
      this.hanldeNetWorkState(options)
    })

    this.setData({
      pageName: options.page_name,
      resource_id: options.resource_id,
      is_show_down: !options.no_down
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },
  onHide: function () {

  },
  onShow: function () {
    Event.release();
    app.globalData.noLoading = true;
  },
  // onUnload: function () {
  //   if(this.data.backgroundAudioManager){
  //     this.data.backgroundAudioManager.stop()
  //     this.backgroundAudioManager={}
  //   }
  // },
  audioError(e) {
    Event.initShowToast('音频加载失败，请重试~', this);
  },
  // 更新进度条
  changeProgress: function (e) {
    if (this.data.isShowPlay) {
      return;
    }
    var x = e.changedTouches[0].pageX - 50;
    //判断边界
    x = x < 0 ? 0 : x;
    x = x > this.data.progressWidth ? this.data.progressWidth : x;
    var p = x / this.data.progressWidth;
    var currentTime_s = Math.round(this.data.duration_s * p);
    this.setData({
      isChangeProgress: true,
      currentTime_s: currentTime_s,
      currentTime: formatTime(currentTime_s),
      progress: p * 100,
      progressPX: x
    })

  },
  /**
   * 检测系统网路环境
   * 
   * @param {Object} -- options
   */
  hanldeNetWorkState(options) {
    let that = this;
    if (wx.getNetworkType) {
      wx.getNetworkType({
        success: function (res) {
          // 返回网络类型, 有效值：
          // wifi/2g/3g/4g/unknown(Android下不常见的网络类型)/none(无网络)
          var networkType = res.networkType
          // 检测是2g/3g/4g的情况
          if (networkType === '2g' || networkType === '3g' || networkType === '4g') {
            wx.showModal({
              title: '提示',
              content: !options.need_new_page ? '您当前的网络环境为' + networkType + ', 是否继续播放?' : '您当前的网络环境为' + networkType + ', 是否继续打开?',
              success: function (res) {
                if (res.confirm) {
                  // 用户点击确定则去拉取资源
                  if (options.book_id) {
                    that.handleQueryBookResourseDetail(options)
                  } else {
                    that.handleGetBookSourceDetail(options)
                  }
                } else if (res.cancel) {
                  // 用户点击取消则跳回到之前页
                  wx.navigateBack();
                }
              }
            })
          } else {
            // wifi情况下自动播放
            if (options.book_id) {
              that.handleQueryBookResourseDetail(options)
            } else {
              that.handleGetBookSourceDetail(options)
            }
          }
        }
      })
    }
  },
  // 从某个时间开始播放
  setProgress: function (e) {
    if (this.data.isShowPlay) {
      return;
    }
    this.data.backgroundAudioManager.seek(this.data.currentTime_s);
    this.setData({
      isChangeProgress: false
    })
  },
  initBackgroundAudioManager() {
    //判断是否是当前mp3
    let res_download_url = this.data.detail && this.data.detail.res_download_url ? this.data.detail.res_download_url : '';
    if (this.data.backgroundAudioManager.src != res_download_url) {
      this.data.backgroundAudioManager = wx.getBackgroundAudioManager();
      this.data.backgroundAudioManager.title = this.data.detail.res_name;
      this.data.backgroundAudioManager.epname = this.data.detail.res_type_name;
      this.data.backgroundAudioManager.singer = "图书小帮手";
      this.data.backgroundAudioManager.coverImgUrl = this.data.detail.book_img_url;
      this.data.backgroundAudioManager.src = this.data.detail.res_download_url;
      var that = this;
      this.data.backgroundAudioManager.onWaiting(function (e) {

        if (that.data.first_time === 0 && app.globalData.system === 'iOS') {
          that.data.first_time++
        } else {
          wx.showLoading({
            title: '加载中...',
          })
          app.globalData.noLoading = false;
        }
      });
      this.data.backgroundAudioManager.onEnded(function (e) {
        that.setData({
          isShowPlay: true
        })
      });
      this.data.backgroundAudioManager.onPlay(function (e) {
        that.setData({
          isShowPlay: false
        })
      });
      this.data.backgroundAudioManager.onPause(function (e) {
        that.setData({
          isShowPlay: true
        })
      });
      this.data.backgroundAudioManager.onEnded(function (e) {
        this.data.backgroundAudioManager.seek(0)
      });
      this.data.backgroundAudioManager.onError(function (e) {
        console.error(e);
        that.audioError(e);
      });
      this.data.backgroundAudioManager.onStop(function (e) {
        console.error(e);
        that.setData({
          isShowPlay: true
        })
      });
      this.data.backgroundAudioManager.onTimeUpdate(function (e) {
        if (that.data.backgroundAudioManager.paused) {
          return;
        }
        if (that.data.duration_s == 0 || that.data.duration_s != that.data.backgroundAudioManager.duration) {
          that.setData({
            duration_s: that.data.backgroundAudioManager.duration,
            duration: formatTime(Math.round(that.data.backgroundAudioManager.duration))
          });
        }
        if (!app.globalData.noLoading) {
          wx.hideLoading();
        }
        if (!that.data.isChangeProgress) {
          that.setData({
            currentTime: formatTime(Math.round(that.data.backgroundAudioManager.currentTime)),
            currentTime_s: Math.round(that.data.backgroundAudioManager.currentTime),
            progress: that.data.backgroundAudioManager.currentTime / that.data.backgroundAudioManager.duration * 100,
            progressPX: Math.round((that.data.backgroundAudioManager.currentTime / that.data.backgroundAudioManager.duration) * that.data.progressWidth)
          })
        }

      });
    } else {
      if (this.data.backgroundAudioManager.paused) {
        this.data.backgroundAudioManager.play();
      } else {
        this.data.backgroundAudioManager.pause();
      }
    }
  },
  // 播放
  handlePlayAudio() {
    this.initBackgroundAudioManager();
    // wx.getBackgroundAudioManager()
  },
  handleControlSpeed(e) {
    //必须是播放状态
    if (this.data.isShowPlay) {
      return;
    }
    if (e.currentTarget.dataset.type == '-1') {
      // 后退
      let c = this.data.backgroundAudioManager.currentTime < 15 ? 0 : this.data.backgroundAudioManager.currentTime - 15;
      this.data.backgroundAudioManager.seek(c);
      this.setData({
        runRewind: false
      })
      setTimeout(() => {
        this.setData({
          runRewind: true
        })
      }, 300)
    } else {
      // 快进
      let c = (this.data.backgroundAudioManager.currentTime + 15) > this.data.backgroundAudioManager.duration ? this.data.backgroundAudioManager.duration - 1 : this.data.backgroundAudioManager.currentTime + 15;
      this.data.backgroundAudioManager.seek(c);
      this.setData({
        runFast: false
      })
      setTimeout(() => {
        this.setData({
          runFast: true
        })
      }, 300)
    }
  },
  // 判断是否收藏
  handleIsFav() {
    addOrRemoveFav({
      type: 1,
      related_id: this.data.resource_id
    }).then(res => {
      this.setData({
        is_fav: res.is_fav ? true : false
      })
      wx.showToast({
        title: res.is_fav ? '收藏成功' : '取消收藏成功',
        icon: 'success',
        duration: 1000,
        mask: true
      })
    }, error => {
      Event.initShowToast(error, this);
    })
  },
  // 获取图书资源详情
  handleQueryBookResourseDetail(payload) {
    wx.showLoading({
      title: '请稍等...',
    })
    var that = this;
    getBookResourceDetail({
      book_id: payload.book_id,
      resource_id: payload.resource_id
    }).then(data => {
      if (data.res_download_url.indexOf('%') != -1) {
        data.res_download_url = decodeURI(data.res_download_url);
      }
      data.res_download_url = encodeURI(data.res_download_url);
      this.setData({
        first_time: 0,
        detail: data,
        is_fav: data.is_fav ? true : false,
        canControl: true
      })
      // this.initBackgroundAudioManager()
      if (wx.hideLoading) wx.hideLoading();
      if (payload.need_new_page) {
        that.setData({
          isShowMessage: true
        })
        if (wx.showLoading) {
          wx.showLoading({
            title: '请稍等...',
          })
        }
        if (wx.downloadFile) {
          wx.downloadFile({
            url: data.res_download_url,
            success: function (res) {
              var filePath = res.tempFilePath
              wx.openDocument({
                filePath: filePath,
                success: function (res) {
                  console.log('打开文档成功')
                  if (wx.hideLoading) wx.hideLoading();
                }
              })
            },
            fail: function (error) {
              if (wx.hideLoading) wx.hideLoading();
              Event.initShowToast(error, this);
            }
          })
        }
      } else {
        that.setData({
          img_src: data.res_download_url
        })
      }
    }).catch(error => {
      Event.initShowToast(error, this);
    })
  },
  // 根据rourse_id获取资源详情
  handleGetBookSourceDetail(payload) {
    if (payload.resource_download_url.indexOf('%') != -1) {
      payload.resource_download_url = decodeURI(payload.resource_download_url);
    }
    this.setData({
      first_time: 0,
      detail: {
        res_download_url: encodeURI(payload.resource_download_url),
        book_title: payload.resource_name,
        res_name: payload.resource_name,
        res_type_name: payload.type_name,
        book_img_url: ""
      },
      is_fav: true
    })
    // this.initBackgroundAudioManager()
  },
  // 下载
  gotoDownload: function () {
    var that = this;
    if (this.data.canControl) {
      // 防止数据没有加载完去点击下载
      Event.freeze(function () {
        var redirect_uri = '../download/index?' +
          'resource_id=' + that.data.detail.resource_id +
          '&download_url=' + encodeURIComponent(that.data.detail.res_download_url) +
          '&res_type_name=' + encodeURIComponent(that.data.detail.res_type_name) +
          '&book_title=' + encodeURIComponent(that.data.detail.book_title) +
          '&res_name=' + encodeURIComponent(that.data.detail.res_name);
        wx.navigateTo({ url: redirect_uri });
      })
    }
  }
})