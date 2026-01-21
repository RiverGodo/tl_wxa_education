import {
  addComment
} from '../../utils/book_comment.js'
import * as Event from '../../utils/eventConfig.js'
const app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    content: '',
    textNum: 0,
    bookId: '',
    isLoading: false
  },
  onLoad(options) {
    this.setData({
      bookId: options.book_id,
      title: options.title
    })
  },
  onShow: function () {
    Event.release();
    app.globalData.noLoading = true;
  },
  handleGetText(e) {
    this.setData({
      textNum: e.detail.cursor,
      content: e.detail.value
    })
  },
  // 评论
  handleSubmit() {
    clearTimeout(this.timer);
    this.setData({
      isLoading: true
    })
    if (this.data.content.split('').every(item => item == ' ')) {
      Event.initShowToast('评论不能为空！', this);
      this.setData({
        isLoading: false
      })
      return;
    }
    addComment({
      book_id: this.data.bookId,
      content: this.data.content,
      is_anonymous: 0
    }).then(res => {
      wx.showToast({
        title: '评论成功!',
        icon: 'succes',
        duration: 1000,
        mask: true
      })
      
      this.timer = setTimeout(() => {
        wx.navigateBack()
      }, 1000)
      this.setData({
        isLoading: false
      })
    }, error => {
      Event.initShowToast(error, this);
      this.setData({
        isLoading: false
      })
    })
  }
})