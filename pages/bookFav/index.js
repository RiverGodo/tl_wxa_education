// pages/bookFav/index.js
const app = getApp();
import {
  getMyFav_v2
} from '../../utils/user_info.js'
import * as Event from '../../utils/eventConfig.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isFavBookList: '',
    isFavSubjectList: '',
    idx: 1,
    animationData: {},
    rpx: '',
    screenHeight: 0,
    isVisibleButton: false,
    is_show_price: true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (app.globalData.system === 'iOS') {
      this.setData({
        is_show_price: false
      })
    } else {
      this.setData({
        is_show_price: true
      })
    }
    this.handleQueryFavList()
    // 获取系统信息
    wx.getSystemInfo({
      success: res => {
        let rpx = 1 * (res.windowWidth * res.pixelRatio) / (750 * res.pixelRatio);
        this.setData({
          rpx: rpx
        })
      }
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
    var animation = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 300,
      timingFunction: "ease",
      delay: 0
    })
    this.animation = animation
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
  
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
  
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
  
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
  
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
  
  },
  // onPageScroll: function (e) {
  //   if (e.scrollTop > this.data.screenHeight) {
  //     if (!this.once) {
  //       this.setData({
  //         isVisibleButton: true
  //       })
  //       this.once = true;
  //     }
  //   } else {
  //     this.setData({
  //       isVisibleButton: false
  //     })
  //     this.once = false;
  //   }
  // },
  // 获取收藏列表
  handleQueryFavList() {
    if (wx.showLoading) {
      wx.showLoading({
        title: "加载中..."
      })
    }
    getMyFav_v2().then(res => {
      res.curriculums.forEach(item => {
        item.subject_name = app.globalData.subjects.find(item1 => item1.subject_id == item.subject_id).short_name;
        item.grade = app.globalData.gradeList.find(gradeItem => {
          return item.grade_id == gradeItem.grade_id
        })
      })
      this.setData({
        isFavBookList: res.books.reverse(),
        isFavSubjectList: res.curriculums.reverse()
      })
      if (wx.hideLoading) wx.hideLoading();
    }, error => {
      if (wx.hideLoading) wx.hideLoading();
      Event.initShowToast(error, this);
    })
  },
  handleChangeSubTab(e) {
    this.animation.translateX(0).step()
    this.setData({
      idx: 1,
      animationData: this.animation.export(),
    })
  },
  handleChangeBookTab(e) {
    this.animation.translateX(200*this.data.rpx).step()
    this.setData({
      idx: 2,
      animationData: this.animation.export()
    })
  },
  handleDownload(e) {
    console.log(111)
    var that = this;
    Event.freeze(function () {
      wx.navigateTo({
        url: '../subjectDetail/subjectDetail?book_id=' + e.currentTarget.dataset.item.book_id + '&subject_name=' + e.currentTarget.dataset.item.subject_name + '&city_name=' + e.currentTarget.dataset.item.city_name
      })
    });
  },
  handleDownloadBook(e) {
    var that = this;
    Event.freeze(function () {
      wx.navigateTo({
        url: '../bookDetail/index?book_id=' + e.currentTarget.dataset.item.book_id + '&subject_name=' + e.currentTarget.dataset.item.subject_name + '&city_name=' + e.currentTarget.dataset.item.city_name
      })
    });
  },
  // 置顶
  gotoTop() {
    // wx.pageScrollTo({
    //   scrollTop: 0
    // })
    this.setData({
      toView: 'book_img'
    })
  },
  touchstart: function (e) {
    this.setData({
      startX: e.changedTouches[0].clientX,
      startY: e.changedTouches[0].clientY
    })
  },
  //滑动事件处理
  touchmove: function (e) {
    let ids = e.currentTarget.dataset.id;
    let startX = this.data.startX,//开始X坐标
      startY = this.data.startY,//开始Y坐标
      touchMoveX = e.changedTouches[0].clientX,//滑动变化坐标
      touchMoveY = e.changedTouches[0].clientY;//滑动变化坐标
    let move = touchMoveX - startX;
    let moveY = touchMoveY - startY;
    if (move < -80 && moveY < 80) {  // 向右
      if (ids == 1) {
        this.handleChangeBookTab()
      }
    } else if (move > 80 && moveY > -80) {
      if (ids == 2) {
        this.handleChangeSubTab()
      }
    }
  },
  handle () {
    wx.navigateBack({
      delta: 1
    })
  }
})