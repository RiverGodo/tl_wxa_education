import {
  getBookResourceDetail
} from "../../utils/book.js"
import {
  addOrRemoveFav
} from '../../utils/user_info.js'
import * as Event from '../../utils/eventConfig.js'
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    pageName: '',
    resourseId: '',
    isFav: false,
    is_show_down: true
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if (options.book_id) {
      this.handleQueryBookResourseDetail({
        book_id: options.book_id,
        resource_id: options.resource_id
      })
    } else {
      this.setData({
        detail: {
          res_name: options.res_name,
          res_type_name: options.type_name,
          res_download_url: options.resource_download_url

        },
        isFav: true
      })
    }
    this.setData({
      resourseId: options.resource_id,
      is_show_down: !options.no_down
    })
  },
  onShow: function(){
    Event.release();
    app.globalData.noLoading = true;
  },
  // 获取图书资源详情
  handleQueryBookResourseDetail(payload) {
    getBookResourceDetail(payload).then(res => {
      if(res.size > 1024){
        res.size = (res.size / 1024).toFixed(2)
        res.real_size = res.size + 'K'
        if(res.size > 1024){
          res.size = (res.size / 1024).toFixed(2)
          res.real_size = res.size + 'M'
        }
      }

      this.setData({
        detail: res,
        isFav: res.is_fav ? true : false
      })
    }, error => {
      console.error(error);
    })
  },
  // 判断是否收藏
  handleIsFav() {
    addOrRemoveFav({
      type: 1,
      related_id: this.data.resourseId
    }).then(res => {
      this.setData({
        isFav: res.is_fav ? true : false
      })
      wx.showToast({
        title: res.is_fav ? '收藏成功' : '取消收藏成功',
        icon: 'success',
        duration: 1000,
        mask: true
      })
    }, error => {
      wx.showToast({
        title: error,
        icon: 'fail',
        duration: 1000,
        mask: true
      })
    })
  },
  gotoDownload: function () {
    var that = this;
    // console.log(that.data.detail.res_download_url.split('?')[0], that.data.detail.res_download_url.split('?')[1].split('=')[1])
    Event.freeze(function () {
      var redirect_uri = '../download/index?'+
          'resource_id=' + that.data.detail.resource_id +
        '&download_url=' + encodeURIComponent(that.data.detail.res_download_url) +
        '&res_type_name=' + encodeURIComponent(that.data.detail.res_type_name) +
          '&book_title=' + encodeURIComponent(that.data.detail.book_title) +
          '&res_name=' + encodeURIComponent(that.data.detail.res_name);
        wx.navigateTo({ url: redirect_uri });
    })
  }
})