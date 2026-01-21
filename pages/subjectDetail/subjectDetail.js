const app = getApp();

import {
  getBookDetail_2,
  addOnlineTestLog,
  setResourceReadLog,
  getBookCommendList,
  setTljyWxaLog    //  来源日志
} from '../../utils/book.js'
import {
  getCommentList,
  addComment
} from '../../utils/book_comment.js'
import {
  getExByCode
} from '../../utils/book_verify.js'
import {
  dateFormat
} from '../../utils/util'
import { obtainCoupon, getCouponListOfBook } from '../../utils/coupon'  // 优惠券
import {
  addOrRemoveFav
} from '../../utils/user_info.js'
import * as buyBook from '../../utils/book_buy.js'
import * as Event from '../../utils/eventConfig.js'

import {
  getCurriculumResourceList
} from '../../utils/book_resource_list.js'

import {
  getOnlineTest
} from '../../utils/online_test.js'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    bookDetail: null,
    state:false,
    toView: '',
    resource: '',
    bookId: '',
    subject_id: '',
    online_test: '',
    book_type: '',
    bookRecource: '',
    commentList: '',
    BookCommendList: [],   // 推荐列表
    vedioUrl: '',
    rpx: '',
    content: '', // 评论内容
    isLoading: false,
    isShowModal: false,
    code: '',
    hiddenDefaultImg: false,
    isVisibleButton: false,
    subject_arr: [],
    validateShowModal: false,
    screenHeight: 0,
    isVerifyAll: false,
    isShowExpandBtn: false,
    isTotal: false,
    tab_top: false, // 是否固定定位
    isTabDetail: true, //tab栏切换显隐
    isTabList: false,
    isTabRecommend: false,
    isTabComment: false, //tab栏切换显隐
    is_myclass: true,
    is_leave_comment: '', // 写评论
    is_show_confirm: false,
    is_send: false,
    focus: true,
    is_play: false,
    is_show_bind_phone: false,
    upper_threshold: 50,
    is_show_price: true,
    is_show_ios_mode: false,
    is_fav: 0,
    buy_fail: false,
    no_show_img: true,
    is_show_share: false,
    is_show_exchange: false,
    is_show_success: false,
    is_show_share_index: false,
    is_show_coupon: false,
    is_show_more: true,
    buttonClicked: false,  // 立即报名连点
    is_get_coupon: 1,   // 是否是领取
    animationData: {},
    animationInfo: {},
    tab: 1
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    /**
     * author wsq 
     * time 19.4.4
     * 根据传入的参数判断操作
     */
    if (options.scene) {
      var scene = decodeURIComponent(options.scene);
      var arrPara = scene.split("&");
      var arr = []; 
      for (var i in arrPara) {
        let spt = arrPara[i].split("=")
        let obj = {
          detail: spt[0],
          id: spt[1]
        }
        arr.push(obj)
      }
      arr.forEach(item => {
        if (item.detail == 'book_id') {
          this.setData({
            bookId: item.id,
            is_show_share_index: true
          })
        } else if (item.detail == 'user_id') {
          this.setData({
            userId: item.id,
            is_show_share_index: true
          })
        }
        /**
         * author wsq
         * time 19.1.11
         * 扫描小程序码的时候记录来源
         */
        if (this.data.bookId && item.detail == 'origin') {
          setTljyWxaLog({
            event_name: "open_course",
            event_value: this.data.bookId,
            event_args: item.id
          }).then(res => {
            console.log(res)
          })
        }
      })
    } else {
      // 把book_id发送到视图层
      this.setData({
        bookId: options.book_id
      })
      if (options.is_show_share_index) {
        this.setData({
          is_show_share_index: true
        })
      }
    }
    this.init()
    if (options.my_class) {
      this.setData({
        isTabDetail: false, //tab栏切换显隐
        isTabList: true,
        isTabComment: false, //tab栏切换显隐
        isTabRecommend: false,
        is_myclass: false
      })
    }
  },
  onShow(options) {
    Event.release();
    var animation1 = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 300,
      timingFunction: "ease",
      delay: 0
    })
    var animation2 = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 600,
      timingFunction: "linear",
      delay: 0
    })
    this.animation = animation1
    this.animations = animation2
    app.globalData.noLoading = false; // ...
    // }, 800)
    // 接收图书版本、年级、学科、城市
    app.isFinishInitData(() => {
      // 页面显示时调用获取图书详情
      this.handleQueryBookDetail(this.data.bookId).then(()=>{
        this.handleGetCouponFunc()
        // 获取图书资源
        if(this.data.bookRecource == '') {
          this.handleQueryBookResourceList(this.data.bookId,4).then(() => {
            this.handleGetBookCommendList(this.data.subject_id)
          })
        }
      })
      this.handleQueryBookCommentList(this.data.bookId)
    })
    this.setData({
      is_show_bind_phone: false
    })
  },
  // // 获取节点高度
  // 暂不需要
  query () {
    const query = wx.createSelectorQuery()
    query.select('.bookWrap').boundingClientRect((rest) => {
      this.setData({
        query_height1: 225 + 50 + rest.height
      })
    }).exec()
    query.select('.a').boundingClientRect((rest) => {
      this.setData({
        query_height2: this.data.query_height1 + rest.height
      })
    }).exec()
    query.select('.book-info').boundingClientRect((rest) => {
      this.setData({
        query_height3: this.data.query_height2 + rest.height
      })
    }).exec()
    query.select('.recommend').boundingClientRect((rest) => {
      this.setData({
        query_height4: this.data.query_height3 + rest.height
      })
    }).exec()
  },
  init () {
    this.setData({
      is_show_confirm: false
    })
    // 刚进入页面的显示加载中
    if (!app.globalData.noLoading) {
      if (wx.showLoading) {
        wx.showLoading({
          title: "加载中..."
        })
      }
    }
    // 获取系统信息
    wx.getSystemInfo({
      success: res => {
        let rpx = 1 * (res.windowWidth * res.pixelRatio) / (750 * res.pixelRatio);
        this.setData({
          screenHeight: res.windowHeight,
          screenHeightcopy: res.windowHeight,
          rpx: rpx,
          is_show_price: res.system.split(' ')[0] !== 'iOS'
        })
      }
    })
  },
  /**
   * author wsq
   * time 19.4.4
   * 播放视频时候记录视频播放位置
   * 因为以前存的是对象，存的是一个位置，所以判断是否是数组，如果不是数组设置成默认数组
   * 如果数组中没有元素就添加一个，如果有元素就判断当前播放的时候是否有存过视频断点，如果有就接着上一次播放的位置播放
   * 如果没有就添加新的元素从头播放
   */
  handleTimeUp (e) {
    let currentTime = Array.isArray(wx.getStorageSync('currentTime')) ? wx.getStorageSync('currentTime') : []
    if (currentTime.length == 0) {
      currentTime.push({
        resource_id: this.data.resource_id,
        currentTime: e.detail.currentTime
      })
    } else {
      var is_true = false
      let _index = 0;
      currentTime.forEach((item,index) => {
        if (item.resource_id == this.data.resource_id) {
          is_true = true;
          _index = index
        }
      })
      if (is_true) {
        currentTime.splice(_index, 1, {
          resource_id: this.data.resource_id,
          currentTime: e.detail.currentTime
        });
      }else {
        currentTime.push({
          resource_id: this.data.resource_id,
          currentTime: e.detail.currentTime
        })
      }
    }
    wx.setStorageSync('currentTime', currentTime)
  },
  // 页面滚动触发的事件
  scroll(e) {
    this.setData({
      scroll_id: ''
    })
    // 如果滚动的高度大于页面滚动页面显示 `返回顶部` 
    if (e.detail.scrollTop > 225 && !this.data.isVisibleButton) {
      this.setData({
        isVisibleButton: true,
      })
    }
    if (e.detail.scrollTop <= 225 && this.data.isVisibleButton) {
      this.setData({
        isVisibleButton: false,
      })
    }
    this.handleScroolQuery()
  },
  /**
   * author wsq
   * time 19.3.29
   * 滑动页面指定模块切换tan栏动效
   */
  handleScroolQuery () {
    const query = wx.createSelectorQuery()
    query.select('.a').boundingClientRect((rest) => {
      if (rest.top < 70) {
        if (this.data.tab == 1) {
          this.handleTab({ currentTarget: { dataset: { tab: 1 } } })
          this.setData({
            tab: 2
          })
        }
      }
    }).exec()
    query.select('.book-info').boundingClientRect((rest) => {
      this.handleScrollCompare(rest, 2, 3, 1);
    }).exec()
    query.select('.recommend').boundingClientRect((rest) => {
      this.handleScrollCompare(rest, 3, 4, 2)
    }).exec()
    query.select('.comment').boundingClientRect((rest) => {
      if (rest.height < this.data.screenHeight) {
        return
      }
      this.handleScrollCompare(rest, 4, 5, 3)
    }).exec()
  },
  /**
   * author wsq
   * time 19.3.29
   * 滑动页面指定模块切换tan栏动效
   * 判断条件
   * 封装
   */
  handleScrollCompare(rest,num1,num2,num3) {
    if (rest.top < 70) {
      if (this.data.tab == num1) {
        this.handleTab({ currentTarget: { dataset: { tab: num1 } } })
        this.setData({
          tab: num2
        })
      }
    } else {
      if (this.data.tab == num2) {
        this.handleTab({ currentTarget: { dataset: { tab: num3 } } })
        this.setData({
          tab: num3
        })
      }
    }
  },
  // 页面转发
  onShareAppMessage: function(menu) {
    this.setData({
      is_show_share: false
    })
    return {
      title: '图书教育',
      path: '/pages/subjectDetail/subjectDetail?book_id=' + this.data.bookId+'&is_show_share_index=true'
    }
  },
  /**
   * author wsq
   * time 19.1.4
   * 新增查看全部客户课程
   * 默认显示4条数据，点击查看更多显示更多数据
   * 查看更多会加载所有的数据
   */
  handleMore(e) {
    wx.showLoading({
      title: "加载中..."
    })
    this.setData({
      is_show_more: false
    })
    if (this.data.resource_count > 4) {
      this.handleQueryBookResourceList(this.data.bookId, this.data.resource_count)
    }
  },

  // 图片加载完成
  loadComplete() {
    this.setData({
      hiddenDefaultImg: true
    })
  },
  // 判断是否收藏
  handleIsFav() {
    addOrRemoveFav({
        type: 0,
        related_id: this.data.bookId
      }).then(res => {
        this.setData({
          is_fav: res.is_fav ? true : false
        })
        let title = res.is_fav ? '收藏成功' : '取消收藏成功'; // 如果有res.is_fav显示收藏成功？
        this.handleShowTSuccess(title);
      })
      .catch(error => {
        Event.initShowToast(error, this);
      })
  },
  // 在线统评
  onLineTongPing(e) {
    let detail = e.currentTarget.dataset.item;
    // 如果online_tp有https://  就跳转显示该连接的页面，否则显示内容
    if (detail.online_tp.indexOf('https://') > -1) {
      app.globalData.url = detail.online_tp;
      wx.navigateTo({
        url: "../webViewPage/webViewPage?hasUrl=true"
      })
    } else {
      wx.showModal({
        title: "提示信息",
        content: detail.online_tp,
        showCancel: false
      })
    }

  },
  // 图书详情页展开，显示全部和收起
  hanldeExpand() {
    this.setData({
      isShowExpandBtn: !this.data.isShowExpandBtn
    })
  },
  // 获取图书详情
  handleQueryBookDetail(book_id) {
    return new Promise((resolve,resject) => {
      getBookDetail_2({
        book_id
      }).then(res => {
        // 适用地区
        let citys = []; 
        let book_type;
        // 遍历城市列表和city_ids列表，如果city_ids中的数据和城市列表中的某一个city_id相同就添加到数组中
        // 再将数组添加到res中，res中的全部数据都是 bookDetail 可以发送到视图显示在页面上
        app.globalData.cityList.forEach(cityItem => {
          res.city_ids.sort((a, b) => a - b).forEach(city_id => {
            if (cityItem.city_id == city_id) {
              citys.push(cityItem)
            }
          })
        })
        if (res.city_ids[0] == 370) {
          citys.push({name: '全国'})
        }
        res.citys = citys;
        book_type = res.book_type == 3 ? '课程' : (res.book_type == 2 ? '图书' :'' )
        app.globalData.gradeList.forEach(grade => {
          if (grade.grade_id == res.grade_id) {
            res.gradeName = grade.name
          }
        })
        app.globalData.subjects.forEach(subject => {
          if (subject.subject_id == res.subject_id) {
            res.subjectName = subject.short_name
          }
        })
        //设置图片宽度
        res.description = res.description.replace(/<img/g, "<img style='width:100%;vertical-align: middle;' ");
        //记录分析日志
        wx.reportAnalytics('course_enter_page', {
          course_name: res.title,
          course_id: this.data.bookId
        });
        this.setData({
          bookDetail: res,
          log_course_title: res.title,
          book_type,
          is_fav: res.is_fav > 0 ? true : false,
          subject_id: res.subject_id
        })
        // 隐藏提示框
        if (wx.hideLoading) wx.hideLoading()
        resolve()
      }, error => {
        resject()
        if (wx.hideLoading) wx.hideLoading()
        Event.initShowToast(error, this);
      })
    })
  },
  // 获取听力课资源
  handleQueryBookResourceList(book_id,page_size) {
    return new Promise((resolve,resject) => {
      getCurriculumResourceList({
        page_size,
        page_index: 0,
        book_id
      }).then(res => {
        if (res.list.length == 0) {
          this.setData({
            is_show_detail: true    // 控制详情在目录加载完后显示
          })
          return;
        }
        this.resource_base = [];
        var num = res.list.length;
        res.list.forEach(item => {
          // 判断是否已结束
          var end_time = new Date(item.end_time);
          var now_time = new Date();
          if (end_time - now_time < 0) {
            item.zb_already = 1
          }
          // 格式化时间
          item.start_time = dateFormat(item.start_time, 'MM月DD日 HH:mm')
          item.end_time = dateFormat(item.end_time, 'HH:mm')
          if (item.type_id == 20 || item.type_id == 21) {
            this.setData({
              is_play: true
            })
          }
        })
        if (res.list[0].type_id == 23) {
          for (var i = 0; i < res.list.length; i++) {
            if (res.list[i].type_id == 23) {
              var re = res.list[i];
              this.resource_base.push({
                downloadAll: re,
                type_id: re.type_id,
                changeShow: res.count > 4 && page_size == 4 ? true : false, // 目录显隐
                type_name: re.NAME,
                book_resource: [],
                no_show: false,
                resource_id: re.resource_idiang
              })
            } else {
              let base = this.resource_base[this.resource_base.length - 1];
              base.book_resource.push(res.list[i])
              base.isShowMore = true;
              base.no_show = true;
            }
          }
          this.setData({
            bookRecource: this.resource_base, 
            resource: res.list,
            is_show_detail: true    // 控制详情在目录加载完后显示
          })
        } else {
          /**
           * author wsq
           * time 19.1.4
           * 如果不是目录的状态，那么所有的资源都放到一个数组中
           */
          this.resource_base.push({
            type_id: 20,
            type_name: '混合',
            book_resource: [],
          });
          for (var i = 0; i < res.list.length; i++) {
            this.resource_base[0].book_resource.push(res.list[i])
          }
          this.setData({
            bookRecource: this.resource_base,
            resource: res.list,
            is_show_detail: true
          })
        }
        this.setData({
          resource_count: res.count
        })
        if (wx.hideLoading) wx.hideLoading()
        // 点击开始学习后跳转页面直接播放第一条
        if (!this.data.is_myclass) {
          this.handlePlayFirstVedio()
        }
        resolve()
      })
    })
  },
  // 获取评论列表
  handleQueryBookCommentList(book_id) {
    getCommentList({
      book_id
    }).then(res => {
      // 时间格式化   .....过滤
      res.forEach(item => {
        if (new Date().getTime() - new Date(item.create_time).getTime() < 7200000) {
          item.create_time = '刚刚'
          return;
        }
        item.create_time = dateFormat(item.create_time, 'YYYY-MM-DD HH:mm')
        if (item.reply) {
          item.reply.forEach(reply_item => {
            if (new Date().getTime() - new Date(reply_item.create_time).getTime() < 7200000) {
              reply_item.create_time = '刚刚'
              return;
            }
            reply_item.create_time = dateFormat(reply_item.create_time, 'YYYY-MM-DD HH:mm')
          })
        }
      })
      this.setData({
        commentList: res
      })
      // if (wx.hideLoading) wx.hideLoading()
    }, error => {
      // if (wx.hideLoading) wx.hideLoading()
      Event.initShowToast(error, this);
    })
  },
  handleGetBookCommendList(subject_id) {
    if (this.data.BookCommendList.length == 0) {
      getBookCommendList({
        token: wx.getStorageSync('token'),
        subject_id: subject_id,  
        book_id: this.data.bookId
      }).then(res => {
        res.forEach(bookItem => {
          //最新接口使用id
          if (bookItem.grade_id) {
            bookItem.grade = app.globalData.gradeList.find(gradeItem => {
              return bookItem.grade_id == gradeItem.grade_id
            })
          } //旧版接口使用 grade_list
          else if (bookItem.grade_list) {
            bookItem.grade = app.globalData.gradeList.find(gradeItem => {
              return bookItem.grade_list[0] == gradeItem.grade_id
            })
          } //展示默认值 
          else {
            bookItem.grade = app.globalData.gradeList[0];
          }
          bookItem.subject_name = app.globalData.subjects.find(item => item.subject_id == bookItem.subject_id).name.substring(0, 1)
        })
        this.setData({
          BookCommendList: res
        })
      })
    }
  },
  // 写评论
  handleLeaveWord() {
    if (this.data.bookDetail) {
      this.setData({
        is_leave_comment: true
      })
    }
  },
  handleCancel() {
    this.setData({
      is_leave_comment: false
    })
  },
  handleGetText(e) {
    if (e.detail.value == '') {
      this.setData({
        content: e.detail.value,
        is_send: false
      })
      return;
    }
    this.setData({
      content: e.detail.value,
      is_send: true
    })
  },
  handleSubmit() {
    if (this.data.content.split('').every(item => item == ' ')) {
      Event.initShowToast('评论不能为空！', this);
      this.setData({
        is_leave_comment: false
      })
      return; 
    }
    var that = this;
    addComment({
      book_id: this.data.bookId,
      content: this.data.content,
      is_anonymous: 0
    }).then(res => {
      this.handleShowTSuccess('评论成功!')
      that.handleQueryBookCommentList(that.data.bookId)
      this.setData({
        is_leave_comment: false
      })
    }, error => {
      Event.initShowToast(error, this);
      this.setData({
        is_leave_comment: false
      })
    })
  },
  handleGetTime () {
    /**
     * author wsq
     * time 19.3.27
     * 如果在点击视频资源的时候本地有数据，那就去本地存的视频断点的位置
     */
    let time = 0;
    let is_true = false;
    for (var i = 0; i < wx.getStorageSync('currentTime').length; i++) {
      if (wx.getStorageSync('currentTime')[i].resource_id == this.data.resource_id) {
        is_true = true;
        time = wx.getStorageSync('currentTime')[i].currentTime;
        break;
      }
    }
    if (is_true) {
      this.setData({
        currentTime: time
      })
    }
  },
  // 根据文件类型跳转到不同页面
  handleClickItem(e) {
    // 获取页面data-item传的数据
    var item = e.currentTarget.dataset.item;
    this.setData({
      resource_id: item.resource_id
    })
    this.handleGetTime()
    var url = item.download_url;
    var resource_id = item.resource_id;
    //没内容
    if (url == '') {
      this.handleShowT('课程尚未开放，请稍后再试')
      return;
    }
    //如果不是免费的，并且没有报名,也不是试看，则提示报名
    if (this.data.bookDetail.ex_role != 0 && this.data.bookDetail.is_verify != 1 && item.free_see != 1) {
      this.handleShowT('请先报名')
      return;
    }
    //记录日志
    setResourceReadLog({
      token: wx.getStorageSync('token'),
      resource_id
    }).then(res => {

    }).catch(err => {
      Event.initShowToast(err, this);
    })
    //跳转逻辑
    this.urlFilter(url, item);
  },
  // 按文件后缀去跳转到指定的页面
  urlFilter(url, item) {
      //如果是视频类型或者是回放状态
      if (item.state == 4 || item.type_id == 21) {
        wx.setKeepScreenOn({
          keepScreenOn: true
        })
        this.setData({
          vedioUrl: url,
          state: item.state == 4 || item.type_id == 21,
          screenHeight: this.data.screenHeightcopy - 260 - 50,
        })
        return;
      }
      // 如果是以http开头的跳转页面
      var liveReg = /(rtmp)/;
      if (liveReg.test(url)) {
        // 关掉直播，审核不通过
        // wx.navigateTo({
        //   url: '../video/video?islive=1&resource_id=' + item.resource_id + '&book_id=' + this.data.bookId + '&type_id=' + item.type_id
        // })
        return;
      }
      // 如果是以.mp4结尾的跳转页面
      var videoReg = /(.mp4)$/;
      if (videoReg.test(url)) {
        // 关掉直播，审核不通过
        // wx.navigateTo({
        //   url: '../video/video?islive=0&resource_id=' + item.resource_id + '&book_id=' + this.data.bookId + '&type_id=' + item.type_id
        // })
        return;
      }

      var audioReg = /(.mp3|.wav|.wma|.asf|.MP3|.WAV|.WMA|.ASF)$/;
      if (audioReg.test(url)) {
        wx.navigateTo({
          url: '../try/index?page_name=听力&resource_id=' + item.resource_id + '&book_id=' + this.data.bookId
        })
        return;
      }
      // 下载
      var zipReg = /(.zip|.rar|.tar|.jar|.bz2|.gzip|.ZIP|.RAR|.TAR|.JAR|.BZ2|.GZIP)$/;
      if (zipReg.test(url)) {
        wx.navigateTo({
          url: '../downloadZip/index?resource_id=' + item.resource_id + '&book_id=' + this.data.bookId + '&no_down=true'
        })
        return;
      }

      var wordReg = /(.doc|.docx|.pdf|.DOC|.DOCX|.PDF)$/;
      if (wordReg.test(url)) {
        wx.navigateTo({
          url: '../try/index?page_name=文档&resource_id=' + item.resource_id + '&book_id=' + this.data.bookId + '&need_new_page=1&no_down=true'
        })
        return;
      }

      var imgReg = /(.jpg|.jpeg|.png)$/;
      if (imgReg.test(url)) {
        wx.navigateTo({
          url: '../try/index?page_name=文档&resource_id=' + item.resource_id + '&book_id=' + this.data.bookId
        })
        return;
      }

  },
  /**
   * author wsq
   * time 19.4.8
   * 点击开始学习，跳转到我的课程详情，会根据  my_class  播放第一个视频
   */
  handleGotoSubjectDetail() {
    buyBook.mix_wx_buy({
      token: wx.getStorageSync('token'),
      book_id: this.data.bookId,
    }).then(res => {
      console.log(res)
    })
    app.getUserInfoFunc((data, type) => {
      if (data.phone == '') {
        this.setData({
          is_show_bind_phone: true
        })
        return;
      } else {
        wx.navigateTo({
          url: '../subjectDetail/subjectDetail?book_id=' + this.data.bookId + '&my_class=my_class'
        })
      }
    })
  },
  handleTab(e) {
    let tab = e.currentTarget.dataset.tab
    this.setData({
      tab
    })
    if (tab == 1) {
      this.animation.translateX(0).step()
      this.setData({
        scroll_id: 'isTabList'
      })
    } else if (tab == 2) {
      this.animation.translateX(180 * this.data.rpx).step()
      this.setData({
        scroll_id: 'isTabDetail' //tab栏切换显隐
      })
    } else if (tab == 3) {
      this.animation.translateX(360 * this.data.rpx).step()
      this.setData({
        scroll_id: 'isTabRecommend'
      })
    } else if (tab == 4) {
      // 获取评论列表
      this.animation.translateX(540 * this.data.rpx).step()
      this.setData({
        scroll_id: 'isTabComment'
      })
    }
    this.setData({
      animationData: this.animation.export()
    })
  },
  /**
   * author wsq
   * time 19.4.8
   * 点击目录名称收起和展开目录
   */
  handleChangeShow(e) {
    var index = e.currentTarget.dataset.index;
    this.data.bookRecource.map((item, idx) => {
      if (item.book_resource.length == 0) {
        this.handleShowT('课程尚未开放，请稍后再试')
      }
      if (idx == index) {
        item.changeShow = !item.changeShow;
        this.setData({
          bookRecource: this.data.bookRecource
        })
      }
    })
  },
  /**
   * author wsq
   * time 18.12.27
   * 拼接该课程的优惠券的id
   * 用于支付的时候筛选能够使用的优惠券
   * coupon_ids 拼接后的id字符串
   */
  gotoWxBuy() {
    Event.buttonClicked(this);
    this.handleGetCouponFunc().then(res => {
      let coupon_ids = ''
      if (res && res.length !== 0) {
        res.forEach(item => {
          coupon_ids += '' + item.id + '、'
        })
      }
      this.setData({
        myCouponList: res,
        is_get_coupon: 1,
        coupon_ids
      })
      wx.navigateTo({
        url: '../wxBuy/wxBuy?book_id=' + this.data.bookId + '&coupon_ids=' + coupon_ids
      })
    })
  },
  handleExchange () {
    this.setData({
      is_show_exchange: true
    })
  },
  bindCodeInput(e) {
    this.setData({
      code: e.detail.value
    })
  },
  /**
   * author wsq
   * time  19.4.10
   * 播放视频中的第一个视频
   */
  handlePlayFirstVedio() {
    var data = '';
    this.data.bookRecource.forEach(item => {
      // 如果是正在播放或者是章节
      if (item.type_id == 20 || item.type_id == 23) {
        for (var i = 0; i < item.book_resource.length;i++) {
          if (item.book_resource[i].type_id == 21) {
            data = item.book_resource[i];
            break;
          }
          if (item.book_resource[i].state == 2 || item.book_resource[i].state == 4) {
            data = item.book_resource[i];
            break;
          }
        } 
      }
      if (item.type_id == 21) {
        data = item.book_resource[0];
      }
    })
    this.setData({
      resource_id: data.resource_id
    })
    this.handleGetTime()
    if (!data) {
      return;
    }
    var url = data.download_url;
    var resource_id = data.resource_id;
    if (url == '') {
      this.handleShowT('课程尚未开放，请稍后再试')
    }
    setResourceReadLog({
      token: wx.getStorageSync('token'),
      resource_id
    }).then(res => {

    }).catch(err => {
      Event.initShowToast(err, this);
    })
    if (data.state == 4 || data.type_id == 21) {
      if (this.data.bookDetail.is_verify != 1 && this.data.bookDetail.ex_role != 0) {
        this.handleShowT('请先报名')
        return;
      }
      wx.setKeepScreenOn({
        keepScreenOn: true
      })
      this.setData({
        vedioUrl: url,
        state: data.state == 4 || data.type_id == 21,
        screenHeight: this.data.screenHeightcopy - 260 - 50,
      })
      return;
    }
    // 不需要兑换、兑换后获取免费增值、兑换后获取所有增值
    if (this.data.bookDetail.ex_role == 0) {
      this.urlFilter(url, data);
    } else if (this.data.bookDetail.ex_role == 1) {
      if (this.data.bookDetail.is_verify == 1) {
        this.urlFilter(url, data);
      } else {
        this.handleShowT('请先报名')
        return;
      }
    } else if (this.data.bookDetail.ex_role == 2) {
      if (this.data.bookDetail.is_verify == 1) {
        this.urlFilter(url, data)
      } else {
        this.handleShowT('请先报名')
        return;
      }
    }
  },
  handleGoToBind() {
    wx.navigateTo({
      url: "/pages/bindPhone/index"
    })
  },
  // 课程兑换
  handleGoExChange() {
    wx.navigateTo({
      url: "/pages/iosexchange/iosexchange"
    })
  },
  handleCreditEx() {
    this.animations.translateY(-900 * this.data.rpx).step()
    this.setData({
      animationInfo: this.animations.export(),
      is_show_ios_mode: true
    })
    var that = this;
    buyBook.user_point_info({
      token: wx.getStorageSync('token'),
      book_id: this.data.bookId
    }).then(res => {
      that.setData({
        pointInfo: res,
      })
    }).catch(error => {
      Event.initShowToast(error, this);
    })
  },
  handleClose() {
    this.animations.translateY(900 * this.data.rpx).step()
    this.setData({
      animationInfo: this.animations.export(),
      is_show_ios_mode: false
    })
  },
  handleCreditBuy() {
    if (this.data.bookDetail.can_use_point >= this.data.bookDetail.point_price) {
      buyBook.point_buy({
        token: wx.getStorageSync('token'),
        book_id: this.data.bookId,
        point: this.data.bookDetail.point_price
      }).then(res => {
        this.handleShowTSuccess('支付成功')
        wx.navigateTo({
          url: '../subjectDetail/subjectDetail?book_id=' + this.data.bookId + '&my_class=my_class'
        })
      }).catch(error => {
        this.handleShowT(error)
        Event.initShowToast(error, this);
      })
      return;
    } else {
      var that = this;
      this.setData({
        buy_fail: true,
        is_show_ios_mode: false
      })
      setTimeout(function() {
        that.setData({
          buy_fail: false
        })
      }, 1000)
    }
  },
  closeBindPhone () {
    this.setData({
      is_show_bind_phone: false
    })
  },
  touchstart: function (e) {
    this.setData({
      startX: e.changedTouches[0].clientX,
      startY: e.changedTouches[0].clientY
    })
  },
  // 滑动事件处理
  touchmove: function (e) {
    let idx = e.currentTarget.dataset.index;
    let startX = this.data.startX,//开始X坐标
      startY = this.data.startY,//开始Y坐标
      touchMoveX = e.changedTouches[0].clientX,//滑动变化坐标
      touchMoveY = e.changedTouches[0].clientY;//滑动变化坐标
    let move = touchMoveX - startX;
    let moveY = touchMoveY - startY;
    let es = {currentTarget:{dataset:{tab : 1}}}
    if (move < -80 && moveY < 80) {  // 向右
      if (idx == 1) {
        es = { currentTarget: { dataset: { tab: 2 } } }
        this.handleTab(es)
      } else if (idx == 2) {
        es = { currentTarget: { dataset: { tab: 3 } } }
        this.handleTab(es)
      } else if (idx == 3) {
        es = { currentTarget: { dataset: { tab: 4 } } }
        this.handleTab(es)
      }
    } else if (move > 80 && moveY > -80) {
      if (idx == 2) {
        es = { currentTarget: { dataset: { tab: 1 } } }
        this.handleTab(es)
      } else if (idx == 3) {
        es = { currentTarget: { dataset: { tab: 2 } } }
        this.handleTab(es)
      } else if (idx == 4) {
        es = { currentTarget: { dataset: { tab: 3 } } }
        this.handleTab(es)
      }
    }
    wx.pageScrollTo({
      scrollTop: 0
    })
  },
  handleItem (e) {
    let book_id = e.currentTarget.dataset.item.book_id;
    wx.navigateTo({
      url: "../subjectDetail/subjectDetail?book_id=" + book_id
    })
  },
  handleIsShare () {
    this.setData({
      is_show_share: true
    })
  },
  handleKeepImg() {
    wx.navigateTo({
      url: '../share/index?book_id='+this.data.bookId
    })
    this.setData({
      is_show_share: false
    })
  },
  handleCloseShare () {
    this.setData({
      is_show_share: false
    })
  },
  exchange_code() {
    this.setData({
      isLoading: true
    })
    getExByCode({
      code: this.data.code,
    }).then(res => {
      if (res.type == 0) {
        wx.showToast({
          title: '您已成功兑换过此内容',
          icon: 'success',
          duration: 1500,
          success: function () {
            setTimeout(function () {
              wx.navigateBack()
            }, 500)
          }
        })
        return;
      }
      if (res.type == 2 && res.content_count > 1) {
        this.setData({
          is_show_checkbox: true
        })
      }
      if (res.content_count == res.options.length) {
        res.options.forEach(item => {
          item.checked = true
        })
      }
      this.setData({
        exchange_info: res,
        isLoading: false,
        is_show_success: true,
        is_show_exchange: false
      })
    })
      .catch(error => {
        this.setData({
          isLoading: false
        })
        this.handleShowT(error)
      })
  },
  handleExchangeClose () {
    this.setData({
      is_show_exchange: false
    })
  },
  handleGoToHome () {
    wx.switchTab({
      url: "/pages/home/home"
    })
  },
  handleCouponClose () {
    this.setData({
      is_show_coupon: false
    })
  },
  /**
   * author wsq
   * time 18.12.27
   * 领取优惠券
   */
  handleGetCoupon () {
    this.handleGetCouponFunc().then(res=> {
      let myCouponLists = [];
      res.forEach(item => {
        item.start_date = dateFormat(item.start_date,'YYYY-MM-DD')
        item.end_date = dateFormat(item.end_date,'YYYY-MM-DD')
      })
      this.setData({
        myCouponList: res || [],
        is_get_coupon: 1
      })
    })
    this.setData({
      is_show_coupon: true
    })
  },
  /**
   * author wsq
   * time 18.12.27
   * 课程能用到的优惠券
   */
  handleGetCouponFunc () {
    return new Promise((resolve,resject) => {
      getCouponListOfBook({
        book_id: this.data.bookId,
        subject_id: this.data.subject_id
      }).then(res => {
        let myCouponLists = []
        res.forEach(item => {
          if (item.state != 3) {
            myCouponLists.push(item)
          }
        })
        this.setData({
          myCouponList: res,
          myCouponLists: myCouponLists
        })
        resolve(res)
      }).catch(err => {
        resject(err)
      })
    })
  },
  handleShowT (text) {
    wx.showToast({
      title: text,
      icon: 'none',
      duration: 1000
    })
  },
  handleShowTSuccess(text) {
    wx.showToast({
      title: text,
      icon: 'success',
      duration: 1000
    })
  }
  /**
   * author wsq
   * time 19.1.11
   * 大于300的课显示弹框添加老师微信
   */
  // handleContactDetail () {
  //   wx.showModal({
  //     title: '提示',
  //     content: '详情请加老师微信：657434507',
  //     confirmText: '复制',
  //     success(res) {
  //       if (res.confirm) {
  //         wx.setClipboardData({
  //           data: '657434507',
  //           success: () => {
                // this.handleShowTSuccess('复制成功')
  //           }
  //         })
  //       }
  //     }
  //   })
  // }
})