import * as Event from '../../utils/eventConfig.js'

Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  properties: {
    bookList: {
      type: Array
    }
  },
  methods: {
    gotoDetail: function (e) {
      Event.freeze(function () {
        wx.navigateTo({
          url: '../bookDetail/index?book_id=' + e.currentTarget.dataset.item.book_id
        })
      })
    }
  }
})