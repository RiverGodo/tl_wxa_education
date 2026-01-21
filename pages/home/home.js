// pages/home/home.js
import {
  getCurriculumList
} from '../../utils/book.js'
import {
  getBannerList
} from '../../utils/banner.js'
import * as Event from '../../utils/eventConfig.js'
var base = require('../../utils/base.js');
const app = getApp();

Page({

  /**
   * 页面的初始数据
   */
  data: {
    banners: [],
    versions: [],
    selectedItem: 0,
    bookList: [],
    curriculumList: [],
    pageSize: 8,
    isVisibleButton: false,
    screenHeight: 0,
    noMoreData: false,
    noMoreData_curriculum: false,
    isLoading: false,
    city: '请选择',
    showWindow: false,
    is_show_price: true,
    animationData: {},
    ids: 1,
    curriculum_subject_id: 0,   // 是否是当前的筛选科目
    subject_ids_filter: 1,
    move_return: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    wx.hideTabBar({
      animation:false 
    })
    wx.showLoading({
      title: '加载中'
    })
    // 获取系统信息
    wx.getSystemInfo({
      success: res => {
        let rpx = 1 * (res.windowWidth * res.pixelRatio) / (750 * res.pixelRatio);
        this.setData({
          screenHeight: res.windowHeight,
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
    this.showTabbar()
    Event.release();
    this.init()
    var animation1 = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 300,
      timingFunction: "ease",
      delay: 0
    })
    this.animation = animation1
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
    this.setData({
      curriculumList: []
    })
    /**
     * author wsq
     * time 18.12.27
     * 下拉刷新的时候重新调筛选科目的方法，下拉刷新默认回首页
     */
    this.handleTab({ currentTarget: { dataset: { id: 1 } } })
    var that = this
    setTimeout(function () {
      that.init()
      wx.stopPullDownRefresh()
    }, 500)
  },

  /**
   * 页面上拉触底事件的处理函数
   */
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
            subject_id: this.data.curriculum_subject_id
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
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (button) {
    return {
      title: '图书教育',
      path: '/pages/home/home'
    }
  },
  init() {
    if (app.globalData.system === 'iOS') {
      this.setData({
        is_show_price: false
      })
    } else {
      this.setData({
        is_show_price: true
      })
    }
    app.getBaseData(() => {
      if (this.data.curriculumList.length === 0) {
        this.handleQueryCurriculumList({
          page_index: 0,
          page_size: this.data.pageSize,
          subject_id: 0
        })
      }

      if (this.data.banners.length === 0) {
        getBannerList().then(res => {
         
          let pop_arr = []
          let date = new Date()
          let year = date.getFullYear()
          let month = date.getMonth()+1
          let day = date.getDate()
          let cur_day =`${year}-${month}-${day}`
          res.forEach(item => {
            if (item.href.indexOf('bookDetail') != -1) {
              var book_id = item.href.split('=')[1];
              item.href = "../subjectDetail/subjectDetail?book_id=" + book_id;
            }
            if (item.is_popup && item.state) {
              pop_arr.push({
                id: item.id,
                day:cur_day,
                state:0
              })
            }
          })
          this.popupStory(pop_arr,res,cur_day)
          this.setData({
            banners: res
          })
        })
      }
    })
  },
  //添加到本地存储并展示到前端弹框
  popupStory(pop_arr,res,cur_day){
    let pop_story =[];
    let story_pop = wx.getStorageSync("popup");
    story_pop = story_pop ? JSON.parse(story_pop) : [];
    let filter_story = story_pop.map(item=>item.id)
    let filter_new = pop_arr.map(item=>item.id)
    //保存旧数据中已经有的数据
    story_pop.map(s=>{
      if(filter_new.indexOf(s.id)>-1){
        pop_story.push(s)
      }
    })
    //添加新数据到新的数据
    pop_arr.map(s=>{
      if(filter_story.indexOf(s.id)==-1){
        pop_story.push(s)
      }
    })
    let pop_model_list=[]
    pop_story.map(item=>{
      let origin = res.filter(r=>r.id==item.id)
      let interval = origin[0].popup_interval_date
      let i_days = Math.floor(Math.abs(Date.parse(new Date()) - Date.parse(item.day)) / (24 * 3600 * 1000))
      //触发条件： 时间间隔和数据库相同 或者首次加载
      if(i_days==interval||item.state==0){
        pop_model_list.push({...origin[0],show:true})
        item.day =cur_day,
        item.state=1
      }
    })
   
    wx.setStorage({
      key: "popup",
      data: JSON.stringify(pop_story)
    })
    this.setData({
      pop_model_list,
      pop_count:pop_model_list.length
    })
    this.showTabbar()
  },
  bannerTap(event) {
    let href = event.currentTarget.dataset.href;
    let indx= event.currentTarget.dataset.idx;
    let page_type= event.currentTarget.dataset.type;
    let data  =page_type==1? this.data.pop_model_list[indx]:this.data.banners[indx]
    let type = data.type;
    if(type==0){
      wx.reportAnalytics('click_banner', {
        url: href,
      });
      var fdStart = href.indexOf("http");
      if (fdStart == 0) {
        app.globalData.url = href;
        wx.navigateTo({
          url: "../webViewPage/webViewPage?hasUrl=true"
        })
      } else if (fdStart == -1) {
        wx.navigateTo({
          url: href
        })
      }
    }else{
      let id = data.id;
      wx.navigateTo({
        url: "../popupRichText/popupRichText?banner_id="+id
      })
    }
   if(page_type==1){
      this.setShowModel(event)
   }
   
  },
  handleQueryCurriculumList(payload) {
    wx.showLoading({
      title: "加载中..."
    })

    getCurriculumList(payload).then(res => {
      // 判断是否返回空数组
      if (res.length == 0) {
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
          noMoreData_curriculum: false,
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
  /**
   * author wsq
   * time 18.12.27
   * 根据科目筛选列表
   * 如果是重新筛选的情况那上拉加载更多就取消防止拼接列表
   * subject_ids_filter 在点击的时候回到tab标识
   */
  handleTab(e) {
    let ids = 1
    if (e.currentTarget) {
      ids = e.currentTarget.dataset.id
    } else {
      ids = e
    }
    let w = 0    // 动画挪动的位置
    let subject_ids_filter = this.data.subject_ids_filter;   // 点击后的默认页
    let payload = {
      page_index: 0,
      page_size: this.data.pageSize
    }
    if (ids == 1) {
      w = 0;
      payload.subject_id = ''
      subject_ids_filter = 1
    } else if (ids == 2) {
      w = 150;
      payload.subject_id = 7
      subject_ids_filter = 2
    } else if (ids == 3) {
      w = 300
      payload.subject_id = 3
      subject_ids_filter = 3
    } else if (ids == 4) {
      w = 450
      payload.subject_id = 2
      subject_ids_filter = 4
    } else {
      w = 600
      payload.subject_id = 8
      subject_ids_filter = 5
    }
    this.handleQueryCurriculumList(payload)
    this.animation.translateX(w * this.data.rpx).step()
    this.setData({
      animationData: this.animation.export(),
      ids: ids,
      is_o_reach_bottom: false,
      subject_ids_filter: subject_ids_filter
    })
  },
  /**
   * author wsq
   * time 18.12.28
   * 在滑动事件开始
   */
  touchstart: function (e) {
    this.setData({
      startX: e.changedTouches[0].clientX,
      startY: e.changedTouches[0].clientY
    })
  },
  /**
   * author wsq
   * time 18.12.28
   * 在滑动事件结束后判断距离
   */
  touchend(e) {
    let startX = this.data.startX,//开始X坐标
      startY = this.data.startY,//开始Y坐标
      endX = e.changedTouches[0].clientX,//滑动变化坐标
      endY = e.changedTouches[0].clientY;//滑动变化坐标
    let move = endX - startX;
    let moveY = endY - startY;
    if (move < -80 && moveY < 80) {  // 向右
      if (this.data.subject_ids_filter > 4) {
        this.setData({
          subject_ids_filter: 5,
        })
      } else {
        this.setData({
          subject_ids_filter: this.data.subject_ids_filter + 1,
        })
      }
      this.handleTab(this.data.subject_ids_filter)
      wx.pageScrollTo({
        scrollTop: 0
      })
    } else if (move > 80 && moveY > -80) {
      if (this.data.subject_ids_filter < 2) {
        this.setData({
          subject_ids_filter: 1,
        })
      } else {
        this.setData({
          subject_ids_filter: this.data.subject_ids_filter - 1,
        })
      }
      this.handleTab(this.data.subject_ids_filter)
      wx.pageScrollTo({
        scrollTop: 0
      })
    }
  },
  setShowModel(e) {
    let idx = 0
    if (e.currentTarget) {
      idx = e.currentTarget.dataset.idx
    }
    this.data.pop_model_list[idx].show = false;
    this.setData({
      pop_model_list: this.data.pop_model_list
    })
    this.showTabbar()
  },
  showTabbar(){
    if(this.data.pop_model_list){
      let count =0
      this.data.pop_model_list.map(item=>{
        if(item.show==true){
          count++
        }
      })
      if(count==0){
        wx.showTabBar()
      }
    }
  
  }
})