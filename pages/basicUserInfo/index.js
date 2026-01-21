// pages/basicUserInfo/index.js
const app = getApp();

import {
  setUserInfo
} from '../../utils/user_info.js'
import {
  getLevelList,
  getList
} from '../../utils/city.js'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    is_change_tab: '',
    is_change_student: '',
    is_student_show: false,
    is_teacher_show: false,
    is_change_time: '',
    is_time_show: false,
    is_change_teacher: '',
    is_change_area: false,
    is_change_student_area: false,
    change_area: '选择省份/地区',
    change_area_save: '',
    user_name: '你的',
    region_a: '',
    region_b: '请选择',
    grade: '',
    a: [],
    province_list: [],
    city_list: [],
    rpx: '',
    year: '',
    change_city: '请选择',
    show_province: true, // 显示省市
    show_city: false, // 显示城市
    show_region: false,
    animationData: {},
    animationInfo: {},
    hot_city: true,
    is_study: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    var date = new Date;
    var year = date.getFullYear();
    var month = date.getMonth() + 1;
    if (month > 6) {
      this.setData({
        year: year + 1
      })
    } else {
      this.setData({
        year
      })
    }
    wx.getSystemInfo({
      success: res => {
        let rpx = 1 * (res.windowWidth * res.pixelRatio) / (750 * res.pixelRatio);
        this.setData({
          rpx: rpx
        })
      }
    })
  },
  onShow() {
    var animation1 = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 400,
      timingFunction: "linear",
      delay: 0
    })
    var animation2 = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 400,
      timingFunction: "linear",
      delay: 0
    })
    this.animation = animation1;
    this.animations = animation2;
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function() {

  },
  handleChangeTab(e) {
    let user_item = e.currentTarget.dataset.item;
    if (user_item == 2) {
      this.setData({
        user_name: '学生'
      })
    }
    if (user_item == 1) {
      this.setData({
        user_name: '你的'
      })
    }
    setUserInfo({
      user_type: user_item
    }).then(res => {
      console.log(res)
    })
    if (user_item != 3) {
      this.setData({
        is_change_tab: user_item,
        is_student_show: true,
        is_teacher_show: false
      })
      return;
    }
    this.setData({
      is_teacher_show: true,
      is_student_show: false,
      is_change_tab: user_item
    })
  },
  handleChangeStudent(e) {
    let user_item = e.currentTarget.dataset.item;
    this.setData({
      is_change_student: user_item,
      is_time_show: true,
      grade: user_item == 1 ? '中考' : '高考'
    })
    setUserInfo({
      grade_id: user_item == 1 ? 10 : 9
    }).then(res => {
      console.log(res)
    })
  },
  handleChangeTime(e) {
    let user_item = e.currentTarget.dataset.item;
    this.setData({
      is_change_time: user_item,
      is_change_student_area: true
    })
    setUserInfo({
      year: user_item
    }).then(res => {
      console.log(res)
    })
  },
  handleChangeTeacher(e) {
    let user_item = e.currentTarget.dataset.item;
    this.setData({
      is_change_teacher: user_item,
      is_change_area: true
    })
  },
  handleChangeHotProvice(e) {
    this.animation.translateX(0 * this.data.rpx).step()
    var user_item = e.currentTarget.dataset.item;
    this.data.region_a = user_item.city_name
    var region_a = this.data.region_a
    var that = this
    this.data.province_list.forEach(item => {
      item.city_list.forEach(city_item => {
        city_item.is_show = false
        if (city_item.city_id == user_item.city_id) {
          city_item.is_show = true
        }
      })
    })
    this.setData({
      animationData: this.animation.export(),
      region_a,
      change_city: '选择城市',
      hot_city: false,
      is_study: true,      
      province_list: this.data.province_list
    })
    setTimeout(function() {
      that.setData({
        show_province: false,
        show_city: true,
      })
    }, 400)
    getLevelList({
      city_id: user_item.city_id
    }).then(res => {
      var city_leve_list = []
      for (var i = 0; i < res.length; i++) {
        var re = res[i];
        if (city_leve_list.findIndex(e => e.city_f == re.city_f) == -1) {
          city_leve_list.push({
            city_f: re.city_f,
            city_list: [{
              city_name: re.name,
              city_id: re.city_id,
              is_show: false
            }]
          });
        } else {
          for (var j = 0; j < city_leve_list.length; j++) {
            var dj = city_leve_list[j];
            if (dj.city_f == re.city_f) {
              dj.city_list.push({
                city_name: re.name,
                city_id: re.city_id,
                is_show: false
              })
            }
          }
        }
      }
      if (res.length == 0) {
        city_leve_list.push({
          city_f: user_item.city_f,
          city_list: [{
            city_name: user_item.city_name + '直辖市'
          }]
        })
        setUserInfo({
          city_id: user_item.city_id
        }).then(res => {
          console.log(res)
        })
      }

      this.setData({
        city_list: city_leve_list,
        change_area: user_item.city_name,
        change_area_save: user_item.city_name
      })
    })
  },
  handleClose() {
    this.animations.translateY(1000 * this.data.rpx).step()
    this.setData({
      animationInfo: this.animations.export()
    })
    this.setData({
      show_region: false
    })
  },
  handleChangeYourArea() {
    this.animations.translateY(-1000 * this.data.rpx).step()
    this.setData({
      animationInfo: this.animations.export()
    })
    this.setData({
      show_region: true
    })
    var cityList = [{
        city_f: 'A',
        city_list: [{
          city_name: '安徽',
          city_id: 107
        }]
      },
      {
        city_f: 'B',
        city_list: [{
          city_f: 'B',
          city_name: '北京',
          city_id: 1
        }]
      },
      {
        city_f: 'C',
        city_list: [{
          city_f: 'C',
          city_name: '重庆',
          city_id: 4
        }]
      },
      {
        city_f: 'F',
        city_list: [{
          city_name: '福建',
          city_id: 125
        }]
      },
      {
        city_f: 'G',
        city_list: [{
            city_name: '甘肃',
            city_id: 320
          },
          {
            city_name: '广东',
            city_id: 212
          },
          {
            city_name: '广西',
            city_id: 234
          }, {
            city_name: '贵州',
            city_id: 274
          }
        ]
      },
      {
        city_f: 'H',
        city_list: [{
          city_name: '海南',
          city_id: 249
        }, {
          city_name: '黑龙江',
          city_id: 67
        }, {
          city_name: '河北',
          city_id: 5
        }, {
          city_name: '河南',
          city_id: 165
        }, {
          city_name: '湖北',
          city_id: 183
        }, {
          city_name: '湖南',
          city_id: 197
        }]
      },
      {
        city_f: 'J',
        city_list: [{
          city_name: '吉林',
          city_id: 57
        }, {
          city_name: '江苏',
          city_id: 81
        }, {
          city_name: '江西',
          city_id: 135
        }]
      },
      {
        city_f: 'L',
        city_list: [{
          city_name: '辽宁',
          city_id: 42
        }]
      },
      {
        city_f: 'N',
        city_list: [{
          city_name: '内蒙古',
          city_id: 29
        }, {
          city_name: '宁夏',
          city_id: 344
        }]
      },
      {
        city_f: 'Q',
        city_list: [{
          city_name: '青海',
          city_id: 335
        }]
      },
      {
        city_f: 'S',
        city_list: [{
          city_name: '山东',
          city_id: 147
        }, {
          city_name: '山西',
          city_id: 17
        }, {
          city_name: '陕西',
          city_id: 309
        }, {
          city_name: '上海',
          city_id: 2
        }, {
          city_name: '四川',
          city_id: 252
        }]
      },
      {
        city_f: 'T',
        city_list: [{
          city_f: 'T',
          city_name: '天津',
          city_id: 3
        }]
      },
      {
        city_f: 'X',
        city_list: [{
          city_name: '西藏',
          city_id: 301
        }, {
          city_name: '新疆',
          city_id: 350
        }]
      },
      {
        city_f: 'Y',
        city_list: [{
          city_name: '云南',
          city_id: 284
        }]
      },
      {
        city_f: 'Z',
        city_list: [{
          city_name: '浙江',
          city_id: 95
        }]
      },
    ]
    var hot_city_list = [{
        city_id: 4,
        city_name: "重庆"
      },
      {
        city_id: 108,
        city_name: '合肥'
      },
      {
        city_id: 253,
        city_name: "成都"
      },
      {
        city_id: 1,
        city_name: "北京"
      },
      {
        city_id: 96,
        city_name: "杭州"
      },
      {
        city_id: 310,
        city_name: "西安"
      },
      {
        city_id: 148,
        city_name: "济南"
      },
      {
        city_id: 136,
        city_name: "南昌"
      },
    ]
    cityList.forEach(item => {
      item.city_list.forEach(city_item => {
        city_item.is_show = false
      })
    })
    this.setData({
      hot_city_list,
      province_list: this.data.province_list.length == 0 ? cityList : this.data.province_list
    })
  },
  handleChangeCity(e) {
    var user_item = e.currentTarget.dataset.item;
    var change_area = this.data.change_area_save + '  ' + user_item.city_name;
    this.animations.translateY(1000 * this.data.rpx).step()
    var that = this;
    this.data.city_list.forEach(item => {
      item.city_list.forEach(city_item => {
        city_item.is_show = false
        if (city_item.city_id == user_item.city_id) {
          city_item.is_show = true
        }
      })
    })
    this.setData({
      change_area,
      is_study: true,
      city_list: this.data.city_list
    })
    setTimeout(function() {
      that.setData({
        show_region: false,
        animationInfo: that.animations.export()
      })
    }, 400)
    setUserInfo({
      city_id: user_item.city_id
    }).then(res => {
      console.log(res)
    })
  },
  handleChangeCityTab(e) {
    var user_item = e.currentTarget.dataset.item;
    if (user_item == 1) {
      this.setData({
        show_province: true,
        show_city: false,
        hot_city: false,
        is_study:true
      })
      this.animation.translateX(-200 * this.data.rpx).step()
      this.setData({
        animationData: this.animation.export()
      })
    } else if (user_item == 2) {
      this.setData({
        show_province: false,
        show_city: true,
        is_study: true        
      })
      this.animation.translateX(0 * this.data.rpx).step()
      this.setData({
        animationData: this.animation.export()
      })
    }
  },
  handleStartStudy() {
    wx.reLaunch({
      url: '/pages/home/home'
    })
  }, 
  handleChangeHotCity (e) {
    var user_item = e.currentTarget.dataset.item;
    this.animations.translateY(1000 * this.data.rpx).step()
    this.setData({
      show_region: false,
      is_study:true,
      change_area: user_item.city_name,
      animationInfo: this.animations.export()
    })
    setUserInfo({
      city_id: user_item.city_id
    }).then(res => {
      console.log(res)
    })
  }
})