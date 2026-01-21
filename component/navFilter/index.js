const app = getApp();
Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  properties: {
    subjects: {
      type: Array
    },
    versions: {
      type: Array
    },
    grades: {
      type: Array
    },
    is_top: {
      type: Boolean
    }
  },
  data: {
    navFilters: [{
      id: 1,
      name: '版本'
    }, {
      id: 2,
      name: '年级'
    }, {
      id: 3,
      name: '学科'
    }],
    currentId: '',
    dataList: [],
    isShowMask: false,
    isShow: false
  },
  // 组件周期
  ready() {
    // 取用户信息
    // app.getUserInfoFunc((data, type) => {
      console.log(1111)
      let res = {}
      // 用户的版本和总版本对比，相同的isSelect为true
      // isSelect为true的下拉菜单中的颜色绿色有对勾图片
      //2018.9.30 lesonli 去掉默认选择版本
      // let versions = this.data.versions.map(item => {
      //   if (item.version_years == data.examination_year) {
      //     item.isSelect = true;
      //   } else {
      //     item.isSelect = false;
      //   }
      //   return item;
      // })
      this.setData({
        dataList: this.data.versions
      })

      // let grades = this.data.grades.map(item => {
      //   if (item.grade_id == data.grade_id) {
      //     item.isSelect = true;
      //   } else {
      //     item.isSelect = false;
      //   }
      //   return item
      // })
      // 在三个筛选中判断筛选的是哪种
      // 然后将筛选后的数组返回把选中的字段显示出来
      // this.setData({
      //   dataList: grades,
      //   navFilters: this.data.navFilters.map(item => {
      //     if (item.id == 2) {
      //       this.data.grades.map(grades_item => {
      //         if (grades_item.grade_id == data.grade_id) {
      //           item.name = grades_item.name
      //         }
      //       })
      //     }
      //     // if (item.id == 1) {
      //     //   item.name = data.examination_year
      //     // }
      //     return item;
      //   })
      // })
      // res.grade_id = [data.grade_id];
      //res.version_years = []
      // res.version_years.push(Number(data.examination_year))
        // 筛选条件确定后，提交方法筛选
      this.triggerEvent('confirm', res)
    // })
  },
  methods: {
    close() {
      this.setData({
        isShowMask: false,
        isShow: false,
        dataList: [],
        currentId: ''
      })
    },
    handleSelNav(e) {
      console.log('handleSelNav');
      var isShow = !this.data.isShow;
      this.setData({
        currentId: e.currentTarget.dataset.id,
        isShowMask: true,
        isShow
      })
      console.log(this.data);
      const paramManager = {
        1: () => {
          this.setData({
            dataList: this.data.versions
          })
        },
        2: () => {
          this.setData({
            dataList: this.data.grades
          })
        },
        3: () => {
          this.setData({
            dataList: this.data.subjects
          })
        }
      }

      if (paramManager[e.currentTarget.dataset.id]) paramManager[e.currentTarget.dataset.id]();
    },
    handleItemNav(e) {
      let res = {}

      const stateById = {
        1: () => {
          let versions = this.data.versions.map(item => {
            if (item.version_years == e.currentTarget.dataset.item.version_years) {
              item.isSelect = true;
            } else {
              item.isSelect = false;
            }
            return item;
          })

          this.setData({
            dataList: versions,
            navFilters: this.data.navFilters.map(item => {
              if (item.id == this.data.currentId) {
                item.name = e.currentTarget.dataset.item.version_years === '全部' ? '版本' : e.currentTarget.dataset.item.version_years
              }
              return item;
            })
          })
        },
        2: () => {
          let grades = this.data.grades.map(item => {
            if (item.grade_id == e.currentTarget.dataset.item.grade_id) {
              item.isSelect = true;
            } else {
              item.isSelect = false;
            }
            return item
          })

          this.setData({
            dataList: grades,
            navFilters: this.data.navFilters.map(item => {
              if (item.id == this.data.currentId) {
                item.name = e.currentTarget.dataset.item.name === '全部' ? '年级' : e.currentTarget.dataset.item.name
              }
              return item;
            })
          })
        },
        3: () => {
          let subjects = this.data.subjects.map(item => {
            if (item.subject_id == e.currentTarget.dataset.item.subject_id) {
              item.isSelect = true;
            } else {
              item.isSelect = false;
            }
            return item
          })
          this.setData({
            dataList: subjects,
            navFilters: this.data.navFilters.map(item => {
              if (item.id == this.data.currentId) {
                item.name = e.currentTarget.dataset.item.name === '全部' ? '学科' : e.currentTarget.dataset.item.name
              }
              return item;
            })
          })
        }
      }
      if (stateById[this.data.currentId]) stateById[this.data.currentId]();

      if (this.data.versions.some(data => data.isSelect)) {
        res.version_years = this.data.versions.filter(data => data.isSelect).map(data => data.version_years)
        if (res.version_years[0] == '全部') {
          delete res.version_years
        }
      }

      if (this.data.grades.some(data => data.isSelect)) {
        res.grade_id = this.data.grades.filter(data => data.isSelect).map(data => data.grade_id)
        if (res.grade_id[0] == 'all') {
          delete res.grade_id
        }
      }

      if (this.data.subjects.some(data => data.isSelect)) {
        res.subject_id = this.data.subjects.filter(data => data.isSelect).map(data => data.subject_id)
        if (res.subject_id[0] == 'all') {
          delete res.subject_id
        }
      }
      if (sameArray(this.oldGrades, res.grade_id) &&
        sameArray(this.oldVersions, res.version_years) &&
        sameArray(this.oldSubjects, res.subject_id)
      ) {} else {
        this.triggerEvent('confirm', res)
      }

      this.oldVersions = res.version_years;
      this.oldGrades = res.grade_id;
      this.oldSubjects = res.subject_id;

      setTimeout(() => {
        this.setData({
          isShowMask: false,
          isShow: false,
          dataList: [],
          currentId: ''
        })
      }, 400)
    },
    handleConfirmInput(e) {
      this.triggerEvent('searchconfirm', e.detail.value)
    },
    handleGetText(e) {
      this.setData({
        isShowCloseIcon: e.detail.value ? true : false
      })
    },
    handleResetInput() {
      this.setData({
        inputValue: '',
        isShowCloseIcon: false
      })
      this.triggerEvent('searchconfirm', '')
    },
    handleScanCode() {
      wx.scanCode({
        success: (res) => {
          var a = /m.tledu100.com/
          var b = /q?bid/
          if (a.test(res.result) && b.test(res.result)) {
            app.globalData.url = res.result;
            wx.navigateTo({
              url: '../bookDetail/index?book_id=' + res.result.substring(res.result.indexOf('=') + 1)
            })
          } else {
            wx.showToast({
              title: '请扫码正确的二维码！',
              icon: 'none',
            })
          }
          // wx.navigateTo({
          //   url: res.result
          // })
        }
      })
    },
    handleGotoVerify() {
      wx.navigateTo({
        url: '../../pages/validate/index'
      })
    }
  }
})

// 判断俩数组是否相同
function sameArray(a = [], b = []) {
  var max, min;
  if (a.length >= b.length) {
    max = a;
    min = b;
  } else {
    max = b;
    min = a;
  }

  return max.find(item => min.indexOf(item) < 0) ? false : true
}