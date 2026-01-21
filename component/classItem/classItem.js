import * as Event from '../../utils/eventConfig.js'
Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  properties: {
    bookList: {
      type: Array
    },
    is_show_price: {
      type: Boolean
    },
    recommend: {
      type: Boolean
    }
  },
  data: {
    default_img_url: 'https://sfile.tledu100.com/tl-book/wxa/images/teacher-default-img.png'
  },
  methods: {
    gotoDetail: function (e) {
      Event.freeze(function () {
        wx.navigateTo({
          url: '../subjectDetail/subjectDetail?book_id=' + e.currentTarget.dataset.item.book_id
        })
      })
    }
  }
})