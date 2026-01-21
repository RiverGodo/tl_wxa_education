import {
  setUserInfo
} from '../../utils/user_info.js';
import {
  getLevelList,
  getList
} from '../../utils/city.js'
import {
  uploadImg
} from '../../utils/base.js';
import * as Event from '../../utils/eventConfig.js'
var app = getApp();
Page({

  /**
   * 页面的初始数据
   */
  data: {
    actionSheetItems: [],
    actionUploadSheetItems: [],
    currentItem: '',
    actionSheetType: 1, // 1 -- 学习阶段, 2 -- 高考时间
    avatarUrl: '',
    nickName: '',
    grade: '',
    year: '',
    identity: '',
    study_stage: '学习阶段',
    change_area: '选择省份/地区',
    change_area_save: '',
    user_name: '你的',
    region_a: '',
    region_b: '请选择',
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
    hot_city: true
  },
  onLoad() {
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
    Event.release();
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
    // 页面显示的时候获取数据
    this.getUserInfo()
  },
  getUserInfo() {
    app.getUserInfoFunc((data) => {
      this.setData({
        avatarUrl: data.avatar_url,
        nickName: data.nickname,
        phone: data.phone,
        grade: data.grade_id == 10 ? '初中' : '高中',
        year: data.examination_year,
        city_id: data.city_id,
        study_stage: data.user_type == 1 ? '学习阶段' : (data.user_type == 2 ? '孩子学习阶段' : '学习阶段'),
        identity: data.user_type == 1 ? '学生' : (data.user_type == 2 ? '家长' : '老师'),
        // city: app.globalData.cityList && app.globalData.cityList.find(item => item.city_id == data.city_id) && app.globalData.cityList.find(item => item.city_id == data.city_id).name 
        change_area: data.city_name
      })
    });
  },
  // 修改昵称
  gotoEditNick() {
    Event.freeze(function() {
      wx.navigateTo({
        url: '../editNickName/index'
      })
    })
  },
  gotoBindPhone() {
    Event.freeze(function() {
      wx.navigateTo({
        url: '../bindPhone/index'
      })
    })
  },
  listenerButton(e) {
    const buttonManager = {
      1: () => {
        wx.showActionSheet({
          itemList: ['拍照', '从手机相册选择'],
          success: (res) => {
            this.handleUploadTypeItem(res.tapIndex)
          },
          fail: function(res) {
            console.log(res.errMsg)
          }
        })
      },
      2: () => {
        this.setData({
          actionSheetType: 1
        })
        let grades = ['初中', '高中'];
        wx.showActionSheet({
          itemList: grades,
          success: (res) => {
            console.log(res)
            var item = grades[res.tapIndex] == '高中' ? 9 : 10;
            this.handleGetItem(item)
          },
          fail: function(res) {
            console.log(res.errMsg)
          }
        })
      },
      3: () => {
        var date = new Date();
        let years = [date.getFullYear().toString(), (date.getFullYear() + 1).toString(), (date.getFullYear() + 2).toString(), (date.getFullYear() + 3).toString()];

        this.setData({
          actionSheetType: 2
        })

        wx.showActionSheet({
          itemList: years,
          success: (res) => {
            this.handleGetItem(years[res.tapIndex])
          },
          fail: function(res) {
            console.log(res.errMsg)
          }
        })
      },
      4: () => {
        this.setData({
          actionSheetType: 4
        })
        let identity = ['学生', '家长', '老师'];
        wx.showActionSheet({
          itemList: identity,
          success: (res) => {
            console.log(res)
            var item = ''
            if (identity[res.tapIndex] == '学生') {
              item = 1
            } else if (identity[res.tapIndex] == '家长') {
              item = 2
            } else {
              item = 3
            }
            this.handleGetItem(item)
          },
          fail: function(res) {
            console.log(res.errMsg)
          }
        })
      }
    }
    if (parseInt(e.currentTarget.dataset.idx)) {
      buttonManager[parseInt(e.currentTarget.dataset.idx)]()
    }
  },
  setUserInfoInvoke(params) {
    return new Promise((resolve, reject) => {
      setUserInfo(params).then(res => {
        wx.showToast({
          title: '设置成功',
          icon: 'success',
          duration: 1000
        })
        resolve()
      }, error => {
        Event.initShowToast(error, this);
        reject();
      })
    })
  },
  // 监听actionSheet触发事件
  handleGetItem(value) {
    let params = {}

    const sheetManager = {
      1: () => {
        app.globalData.userInfo.grade_id = value
        this.setUserInfoInvoke({
          grade_id: value
        }).then(_ => {
          this.setData({
            grade: (value == 9 ? '高中' : '初中')
          })
        })
      },
      2: () => {
        app.globalData.userInfo.examination_year = value;
        this.setUserInfoInvoke({
          year: value
        }).then(_ => {
          this.setData({
            year: value
          })
        })
      },
      4: () => {
        this.setUserInfoInvoke({
          user_type: value
        }).then(_ => {
          this.setData({
            identity: (value == 1 ? '学生' : (value == 2 ? '家长' : '老师'))
          })
        })
      }
    }

    if (sheetManager[this.data.actionSheetType]) {
      sheetManager[this.data.actionSheetType]();
    }
  },
  // 拍照或者相册里找图片
  handleUploadTypeItem(tapIndex) {
    let that = this;
    wx.showLoading({
      title: '请稍等...',
    })
    // 从相册获取
    wx.chooseImage({
      count: 1, // 默认9
      sizeType: ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: tapIndex === 1 ? ['album'] : ['camera'], // 可以指定来源是相册还是相机，默认二者都有
      success: (res) => {
        uploadImg(res.tempFilePaths[0], 'tl-book/header_image', function(data) {
          app.globalData.userInfo.avatar_url = data;
          that.setUserInfoInvoke({
            avatar_url: data
          }).then(_ => {
            that.setData({
              avatarUrl: data
            })
            if (wx.hideLoading) {
              wx.hideLoading()
            }
          })
        }, function(error) {
          if (wx.hideLoading) {
            wx.hideLoading()
          }
        })
      },
      fail: (error) => {
        if (wx.hideLoading) {
          wx.hideLoading()
        }
      }
    })
  },
  handleChangeHotProvice(e) {
    console.log(e)
    var user_item = e.currentTarget.dataset.item;
    this.data.region_a = user_item.city_name
    var region_a = this.data.region_a
    var that = this
    this.animation.translateX(0 * this.data.rpx).step()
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
      }
      setUserInfo({
        city_id: user_item.city_id
      }).then(res => {
        console.log(res)
      })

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
    ];
    var hot_city_list = [{
        city_id: 95,
        city_name: '浙江'
      },
      {
        city_id: 107,
        city_name: "安徽"
      },
      {
        city_id: 252,
        city_name: "四川"
      },
      {
        city_id: 5,
        city_name: "河北"
      },
      {
        city_id: 147,
        city_name: "山东"
      },
      {
        city_id: 135,
        city_name: "江西"
      },
      {
        city_id: 212,
        city_name: "广东"
      },
      {
        city_id: 4,
        city_name: "重庆"
      }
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
        hot_city: false
      })
      this.animation.translateX(-200 * this.data.rpx).step()
      this.setData({
        animationData: this.animation.export()
      })
    } else if (user_item == 2) {
      this.setData({
        show_province: false,
        show_city: true
      })
      this.animation.translateX(0 * this.data.rpx).step()
      this.setData({
        animationData: this.animation.export()
      })
    }
  },
  handleChangeHotCity(e) {
    var user_item = e.currentTarget.dataset.item;
    this.animations.translateY(1000 * this.data.rpx).step()
    this.setData({
      show_region: false,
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