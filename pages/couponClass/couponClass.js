// pages/couponClass/couponClass.js
import {
  getCurriculumList
} from '../../utils/book.js'
import * as Event from '../../utils/eventConfig.js'
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageSize: 8,
    curriculumList: [],
    isLoading: false,
    is_show_price: true,
    is_show_input: false,
    noMoreData_curriculum: false,
    subject_item_info: '全部',
    subject_item: ['全部','英语','物理','数学','化学','语文']
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (options.ids) {
      this.setData({
        is_show_total: true,
        is_show_input: true
      })
    }
    this.setData({
      limited_amount: options.limited_amount,
      discount_amount: options.discount_amount,
      id: options.id || '',
      subject_id: options.subject_id || ''
    })
    if (app.globalData.system === 'iOS') {
      this.setData({
        is_show_price: false
      })
    } else {
      this.setData({
        is_show_price: true
      })
    }
    app.isFinishInitData(() => {
      if (app.globalData.userInfo) {
        let payload = {
          page_index: 0,
          page_size: this.data.pageSize,
        }
        if (options.id) {
          payload.coupon_id = options.id
        } else if (options.subject_id) {
          payload.subject_id = options.subject_id
        }
        if (this.data.curriculumList.length === 0) {
          this.handleQueryCurriculumList(payload)
        }
      }
    })
  },
  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },
  onReachBottom() {
    if (this.data.noMoreData_curriculum) {
      return;
    }
    if (!this.data.isLoading) {
      if (this.data.selectedItem == 1) {
        this.pageIndex++;
      } else {
        this.pageIndex_curriculum++;

        this.handleQueryCurriculumList({
          ...{
            page_index: this.pageIndex_curriculum,
            page_size: this.data.pageSize,
            subject_id: this.data.curriculum_subject_id || 0,
            coupon_id: this.data.id || 0
          }
        })
      }
      /**
       * author wsq
       * time 18.12.27
       * 下拉的时候是否拼接课程
       */
      this.setData({
        is_o_reach_bottom: true
      })
    }
  },
  handleQueryCurriculumList(payload) {
    if (wx.showLoading) {
      wx.showLoading({
        title: "加载中..."
      })
    }
    getCurriculumList(payload).then(res => {
      // 判断是否返回空数组
      if (res.length == 0) {
        /**
         * author wsq
         * time 19.1.2
         * 如果返回值是空数组并是输入框搜索时筛选那么就返回空数组
         */
        if (payload.search_content) {
          this.setData({
            curriculumList: []
          })
          if (wx.hideLoading) {
            wx.hideLoading()
          }
          return;
        }
        if (this.data.curriculumList.length > 0) {
          this.setData({
            noMoreData_curriculum: true
          })
        }
        this.setData({
          isLoading: true
        })

        if (wx.hideLoading) wx.hideLoading();
      } else {
        this.setData({
          curriculum_subject_id: payload.subject_id    // 传入的课程id
        })
      }
      let curriculumList
      /**
       * author wsq
       * time 18.12.27
       * 如果是上拉就拼接课程，如果不是上拉就获取新的列表
       */
      if (this.data.is_o_reach_bottom) {
        curriculumList = [...this.data.curriculumList, ...res];
      } else {
        curriculumList = [...res];
      }
      curriculumList.forEach(bookItem => {
        //最新接口使用id
        if (bookItem.grade_id) {
          bookItem.grade = app.globalData.gradeList.find(gradeItem => {
            return bookItem.grade_id == gradeItem.grade_id
          })
        } //旧版接口使用 grade_list
        else if (bookItem.grade_list) {
          bookItem.grade = app.globalData.gradeList.find(gradeItem => {
            return bookItem.grade_list[0] == gradeItem.grade_id
          })
        } //展示默认值 
        else {
          bookItem.grade = app.globalData.gradeList[0];
        }
        bookItem.subject_name = app.globalData.subjects.find(item => item.subject_id == bookItem.subject_id).short_name
        if (bookItem.has_ex === 0 && bookItem.has_online_test === 0) {
          bookItem.isShowType = false
        } else {
          bookItem.isShowType = true
        }
      })

      this.pageIndex_curriculum = payload.page_index;
      this.setData({
        curriculumList,
        isLoading: false
      })

      if (wx.hideLoading) {
        wx.hideLoading()
      }
    })
      .catch(error => {
        Event.initShowToast(error, this);
        if (wx.hideLoading) wx.hideLoading();
      })
  },
  tapMyLink(event) {
    this.setData({
      selectedItem: event.currentTarget.dataset.num
    })
  },
  handleShowChange () {
    if (this.data.show_subject_item) {
      this.setData({
        show_subject_item: false
      })
    } else {
      this.setData({
        show_subject_item: true
      })
    }
  },
  handleChange (e) {
    let index = e.currentTarget.dataset.index
    this.setData({
      subject_item_info: this.data.subject_item.filter((item, _index) => index == _index)
    })
    let payload = {
      page_index: 0,
      page_size: this.data.pageSize,
    }
    if (index == 1) {
      payload.subject_id = 3
    } else if (index == 2) {
      payload.subject_id = 7
    } else if (index == 3) {
      payload.subject_id = 2
    } else if (index == 4) {
      payload.subject_id = 8
    } else if (index == 5) {
      payload.subject_id = 1
    } else {
      payload.subject_id = 0
    }
    this.handleQueryCurriculumList(payload)
    this.setData({
      show_subject_item: false,
      is_o_reach_bottom: false
    })
  },
  handleGetText (e) {
    let inputValue = e.detail.value;
    let payload = {
      page_index: 0,
      page_size: this.data.pageSize,
      subject_id: this.data.subject_id,
      coupon_id: this.data.id,
      search_content: inputValue
    }
    this.handleQueryCurriculumList(payload)
  },
})