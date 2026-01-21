import { setUserInfo } from '../../utils/user_info.js';
import * as Event from '../../utils/eventConfig.js'
var app = getApp();
var date = new Date();
Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  properties: {
    navs: {
      type: Array
    },
    subjects: {
      type: Array
    },
    versions: {
      type: Array
    },
    grades: {
      type: Array
    },
    city: {
      type: Object
    }
  },
  data: {   
    grade_id: 10,
    currentYear: date.getFullYear(),
    years: [date.getFullYear(), date.getFullYear() + 1, date.getFullYear() + 2, date.getFullYear() + 3]
  },
  methods: {
    close(){
      this.triggerEvent('close');
    },
    handleSelect(e) {
      console.log(e.currentTarget.dataset);
      this.setData({
        grade_id: ~~e.currentTarget.dataset.grade_id
      })
      // setUserInfo({
      //   grade_id: e.currentTarget.dataset.grade_id
      // }).then(res => {
      //   wx.showToast({
      //     title: '设置成功',
      //     icon: 'success',
      //     duration: 1000
      //   })
      //   this.setData({
      //     grade: e.currentTarget.dataset.grade_id
      //   })
      // }, error => {
      //   console.log(error);
      // })
    },
    handleSelectYear(e) {
      this.setData({
        currentYear: e.currentTarget.dataset.year
      })
      // setUserInfo({
      //   year: e.currentTarget.dataset.year
      // }).then(res => {
      //   wx.showToast({
      //     title: '设置成功',
      //     icon: 'success',
      //     duration: 1000
      //   })
      //   this.setData({
      //     year: e.currentTarget.dataset.year
      //   })
      // }, error => {
      //   console.log(error);
      // })
    },
    gotoArea() {
      Event.freeze(function(){
        wx.navigateTo({
          url: '../area/index?pageIndex=1',
        })
      })
    },
    handleSubmit() {
      this.setData({
        isLoading: true
      })
      setUserInfo({
        year: this.data.currentYear,
        grade_id: this.data.grade_id,
        city_id: this.data.city ? this.data.city.city_id : 0
      }).then(res => {
        wx.showToast({
          title: '设置成功',
          icon: 'success',
          duration: 1000
        })
        this.setData({
          isLoading: false
        })
        this.close();
      }).catch(error => {
        this.setData({
          isLoading: false
        })
        console.log(error);
      })
    }
  }
})
