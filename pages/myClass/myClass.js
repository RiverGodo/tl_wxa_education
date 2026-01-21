const app = getApp();
import {
  getMyCurriculumList,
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
    rpx: '',
    screenHeight: 0,
    toView: '',
    isVisibleButton: false,
    teacher_img_url_default: 'https://sfile.tledu100.com/tl-book/wxa/images/teacher-default-img.png',
    teacher_name_default: '图书教育'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    
  },
  onShow () {
    app.isFinishInitData(() => {
      this.handleQueryFavList();
    })
  },
  // 获取图书列表
  handleQueryFavList() {
    if (wx.showLoading) {
      wx.showLoading({
        title: "加载中..."
      })
    }
    getMyCurriculumList().then(res => {
      res.forEach(item => {
        item.is_not_study = 2
        if (item.has_learn_count == item.resource_total_count) {
          item.is_not_study = 1
        }
        if (item.has_learn_count == 0) {
          item.is_not_study = 0
        }
        app.globalData.gradeList.forEach(grade_item => {
          if (item.grade_id == grade_item.grade_id) {
            item.grade = grade_item.name
          }
        })
        app.globalData.subjects.forEach(subject_item => {
          if (item.subject_id == subject_item.subject_id) {
            item.subject = subject_item.short_name
          }
        })
      })
      this.setData({
        isVerifyBookList: res.reverse()
      })
      if (wx.hideLoading) wx.hideLoading();
    }, error => {
      if (wx.hideLoading) wx.hideLoading();
      // Event.initShowToast(error, this);
    })
  },
  handleDownload(e) {
    var that = this;
    Event.freeze(function() {
      wx.navigateTo({
        url: '../subjectDetail/subjectDetail?book_id=' + e.currentTarget.dataset.item.book_id + '&subject_name=' + e.currentTarget.dataset.item.subject_name + '&city_name=' + e.currentTarget.dataset.item.city_name + '&my_class=my_class'
      })
    });
  },
})