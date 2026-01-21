// indfex.js
//获取应用实例
import {
  getBookList
} from '../../utils/book.js'
import * as Event from '../../utils/eventConfig.js'
var base = require('../../utils/base.js');
const app = getApp();
Page({
  data: {
    versions: [],
    bookList: [],
    formInline: {

      page_index: 0,
      page_size: 8
    },
    search_content: '',
    city: '请选择',
    screenHeight: 0,
    isVisibleButton: false,
    showWindow: false,
    isLoading: false,
    noMoreData: false,
    pageSize: 8,
    is_top: false,
  },
  onShow() {
    Event.release();
    this.init()
  },
  onPullDownRefresh: function () {
    this.setData({
      bookList: []
    })
    var that = this
    setTimeout(function () {
      that.handleQueryBookList(Object.assign(that.data.formInline, {
        page_index: 0,
        page_size: 8
      }))
      wx.stopPullDownRefresh()
    }, 500)
  },
  onPageScroll: function (e) {
    if (e.scrollTop >= 160 && !this.data.is_top ) {
      this.setData({
        is_top: true
      })
    }
    if (e.scrollTop < 160 && this.data.is_top) { 
      this.setData({
        is_top: false
      })
    }
  },
  init() {
    app.getBaseData(() => {
      if (app.globalData.userInfo) {
        let city = app.globalData.cityList && app.globalData.cityList.find(item => app.globalData.userInfo.city_id == item.city_id)
        this.setData({
          city: city ? city : ''
        })
      }

      if (this.data.bookList.length === 0) {
        this.handleQueryBookList({
          page_index: 0,
          page_size: this.data.pageSize
        })
      }

      this.setData({
        showWindow: app.globalData.grade_id == 0 ? false : true,
        versions: [{
          version_years: '全部',
          isSelect: false
        }, ...app.globalData.versions.map(item => {
          item.isSelect = false;
          return item
        }), { version_years: app.globalData.versions[app.globalData.versions.length - 1].version_years + 1, isSelect: false }],
        subjects: [{
          subject_id: 'all',
          name: '全部',
          isSelect: false
        }, ...app.globalData.subjects.map(item => {
          item.isSelect = false;
          return item
        })],
        grades: [{
          grade_id: 'all',
          name: '全部',
          isSelect: false
        }, ...app.globalData.gradeList.map(item => {
          item.isSelect = false;
          return item;
        })]
      })

      if (wx.hideLoading) {
        wx.hideLoading()
      }
    })
  },
  // 上拉刷新
  onReachBottom() {
    if (!this.data.isLoading) {
      this.pageIndex++;
      this.setData({
        formInline: this.data.formInline
      })
      this.handleQueryBookList({
        ...this.data.formInline,
        ...{
          page_index: this.pageIndex,
          page_size: this.data.pageSize
        }
      })
    }
  },
  close() {
    this.setData({
      showWindow: false
    })
  },
  // 搜索
  handleConfirmInput(e) {
    var searchContent = {};
    var formInline = this.data.formInline;

    if (e.detail) {
      searchContent.search_content = e.detail
      wx.reportAnalytics('api_search', {
        search_content: e.detail,
      });
    }

    if (formInline.search_content) {
      if (e.detail.value) {
        formInline.search_content = e.detail.value;
      } else {
        delete formInline.search_content
      }
    }

    this.setData({
      bookList: [],
      formInline: {
        ...searchContent,
        ...formInline
      }
    })

    this.handleQueryBookList({
      ...this.data.formInline,
      ...{
        page_index: 0,
        page_size: this.data.pageSize
      }
    })
    
  },
  // 选择分类
  done(v) {
    var detail = v.detail;
    var formInline = this.data.formInline;
    // 选中或者取消选中课程或者版本
    let params = ['subject_id', 'version_years', 'grade_id']
    let log_params = {};
    params.map(item => {
        if (detail[item]) {
          formInline[item] = detail[item];
          log_params[item] = detail[item][0];
        } else {
          delete formInline[item]
          log_params[item] = -1;      
        }
    });
    wx.reportAnalytics('api_filter',log_params);
    this.setData({
      bookList: [],
      formInline: formInline
    })
    // 删除选中字段
    delete this.data.formInline.isSelect;

    // 删除name字段
    if (this.data.formInline.name) {
      delete this.data.formInline.name;
    }
    this.handleQueryBookList({
      ...this.data.formInline,
      ...{
        page_index: 0,
        page_size: this.data.pageSize
      }
    })
  },
  onLoad(options) {
    this.pageIndex = 0;
    if (wx.showLoading) {
      wx.showLoading({
        title: '请稍等...',
      })
    }


    // 暂停1000毫秒之后跳转到指定详情页。
    setTimeout(() => {
      if (options.keyword) {
        var formInline = this.data.formInline;

        this.setData({
          bookList: [],
          formInline: {
            ...{ search_content: options.keyword },
            ...formInline
          }
        })
        // console.log(this.data.formInline)
        this.handleQueryBookList(
          this.data.formInline
        )
      }

      if (options.book_id) {
        wx.navigateTo({
          url: '../bookDetail/index?book_id=' + options.book_id
        })
      }
    }, 1000)
  },
  // 获取图书列表
  handleQueryBookList(payload) {
    if (wx.showLoading) {
      wx.showLoading({
        title: "加载中..."
      })
    }

    getBookList(payload).then(res => {
      // 判断是否返回空数组
      if (res.length == 0) {
        if (this.data.bookList.length > 0) {
          this.setData({
            noMoreData: true
          })
        }
        this.setData({
          isLoading: true
        })

        if (wx.hideLoading) wx.hideLoading();
      } else {
        this.setData({
          noMoreData: false
        })
      }
      // 图书列表

      let bookList = [...this.data.bookList, ...res];

      bookList.forEach((bookItem,index) => {
        var description = bookItem.description.replace(/<[^>]+>/g, "");
        // console.log(bookItem.description.replace(/<[^>]+>/g, ""));
        bookList[index].description = description;
        // console.log(bookList[index].description);

        
        //最新接口使用id
        if (bookItem.grade_id) {
          bookItem.grade = app.globalData.gradeList.find(gradeItem => {
            return bookItem.grade_id == gradeItem.grade_id
          })
        }//展示默认值 
        else {
          bookItem.grade = app.globalData.gradeList[0];
        }

        bookItem.subject_name = app.globalData.subjects.find(item => item.subject_id == bookItem.subject_id).name

        if (bookItem.has_ex === 0 && bookItem.has_online_test === 0 && bookItem.canfeedback <= 0) {
          bookItem.isShowType = false
        } else {
          bookItem.isShowType = true
        }
        // var resource = [];
        // bookItem.resource_type_arr.map (typeItem => {
        //   resource.push(typeItem.type_name)
        // })
        // bookItem.resource = resource;
        // var description = bookItem.description.replace(/<[^>]+>/g, "");
        // this.bookList.description = description;
        // console.log(this.data);
        // console.log(bookItem.description.replace(/<[^>]+>/g, ""));
          // var obj = bookItem.description;
          // console.log(split(bookItem.description));
      })
      this.pageIndex = payload.page_index;

      this.setData({
        bookList,
        isLoading: false
      })

      if (wx.hideLoading) {
        wx.hideLoading()
      }
    })
      .catch(error => {
        // Event.initShowToast(error, this);
        if (wx.hideLoading) wx.hideLoading();
      })
  },
  // 去详情页
  // gotoDetail: function (e) {
  //   Event.freeze(function () {
  //     wx.navigateTo({
  //       url: '../bookDetail/index?book_id=' + e.currentTarget.dataset.item.book_id
  //     })
  //   })
  // }
})