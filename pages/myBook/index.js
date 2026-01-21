const app = getApp();
import {
  getMyBookList,
  getStudyProgress
} from '../../utils/user_info.js'
import * as Event from '../../utils/eventConfig.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    name: '高中名校期中、期末联考测试卷（北师大高一下）北师大高一下高一下高一',
    windowWidth: 0,
    idx: 1,
    isVerifyBookList: [],
    isMyBookList: [],
    rpx: '',
    screenHeight: 0,
    toView: '',
    isVisibleButton: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },
  onShow() {
    this.handleQueryMyBookList();
  },
  // 获取我的图书列表
  handleQueryMyBookList() {
    if (wx.showLoading) {
      wx.showLoading({
        title: "加载中..."
      })
    }
    getMyBookList().then(res => {
      var isMyBookList = res.reverse();
      this.setData({
        isMyBookList: isMyBookList
      })
      if (wx.hideLoading) wx.hideLoading();
    }, error => {
      if (wx.hideLoading) wx.hideLoading();
      // Event.initShowToast(error, this);
    })
  },
  handleDownloadBook(e) {
    var that = this;
    Event.freeze(function () {
      wx.navigateTo({
        url: '../bookDetail/index?book_id=' + e.currentTarget.dataset.item.book_id + '&subject_name=' + e.currentTarget.dataset.item.subject_name + '&city_name=' + e.currentTarget.dataset.item.city_name
      })
    });
  },
})