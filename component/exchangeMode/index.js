import {
  getExByCode
} from '../../utils/book_verify.js'
Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  properties: { 
    is_show_success: {
      type: Boolean
    },
    exchange_info: {
      type: Object
    },
    code: {
      type: String
    }
  },
  data: {
    
  },
  methods: { 
    handleChooseClose() {
      this.setData({
        is_show_success: false
      })
    },
    radioChange(e) {
      if (Array.isArray(e.detail.value) && e.detail.value.length > this.data.exchange_info.content_count) {
        wx.showToast({
          title: '只可以选' + this.data.exchange_info.content_count + '门课哦',
          icon: 'none',
          duration: 1500
        })
      }
      var choose_subject = []
      this.data.exchange_info.options.forEach(item => {
        if (Array.isArray(e.detail.value)) {
          e.detail.value.forEach(e_item => {
            if (item.related_name == e_item) {
              choose_subject.push(item)
              if (choose_subject.length > this.data.exchange_info.content_count) {
                choose_subject.length = this.data.exchange_info.content_count
              }
              this.setData({
                choose_subject
              })
            }
          })
        } else {
          if (item.related_name == e.detail.value) {
            choose_subject.push(item)
            this.setData({
              choose_subject
            })
          }
        }
      })
    },
    handleIncome() {
      if (this.data.exchange_info.type == 3) {
        wx.switchTab({
          url: '../myClass/myClass'
        })
        return;
      }
      getExByCode({
        code: this.data.code,
        bind_content: this.data.choose_subject
      }).then(res => {
        wx.switchTab({
          url: '../myClass/myClass'
        })
      }).catch(error => {
        this.setData({
          isLoading: false
        })
        wx.showToast({
          title: error,
          icon: 'none',
          duration: 1500
        })
      })
    },
    handleClose() {
      wx.navigateBack()
    }
  }
})