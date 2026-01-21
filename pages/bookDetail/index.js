const app = getApp();

import {
  getBookDetail_2,
  addOnlineTestLog,
  checkResourcePermission,
  setResourceReadLog,
  setTljyWxaLog
} from '../../utils/book.js'
import {
  getCommentList,
  addComment
} from '../../utils/book_comment.js'
import {
  old_verify,
  bookVerifyByWxLP,
  getExByCode
} from '../../utils/book_verify.js'
import { dateFormat } from '../../utils/util'
import {
  addOrRemoveFav
} from '../../utils/user_info.js'

import * as Event from '../../utils/eventConfig.js'

import { getBookResourceList } from '../../utils/book_resource_list.js'

import { getOnlineTest } from '../../utils/online_test.js'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    bookDetail: null,
    resource: '',
    bookId: '',
    online_test: '',
    book_type: '',
    bookRecource: '',
    isLoading: false,
    isShowModal: false,
    is_show_modal_bg: false,
    code: '',
    hiddenDefaultImg: false,
    isVisibleButton: false,
    subject_arr: [],
    validateShowModal: false,
    screenHeight: 0,
    isVerifyAll: false,
    isShowExpandBtn: false,
    isTotal: false,
    is_show_bind_phone: false,
    video_state: false, //  是否显示视频
    is_has_coupon: false,   // 验证成功后是否有优惠券赠送
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 刚进入页面的显示加载中
    if (!app.globalData.noLoading) {

      if (wx.showLoading) {
        wx.showLoading({
          title: "加载中..."
        })
      }
    }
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
        }
        /**
         * author wsq
         * time 19.7.2
         * 扫描小程序码的时候记录来源
         */
        if (this.data.bookId && item.detail == 'origin') {
          setTljyWxaLog({
            event_name: "scan_qrcode",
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
    }
    // 获取系统信息
    wx.getSystemInfo({
      success: res => {
        this.setData({
          screenHeight: res.windowHeight
        })
      }
    })
  },
  onShow(options) {
    Event.release();
    // this.setData({
    //   is_show_bind_phone: false
    // })
    // 获取评论列表
    app.globalData.noLoading = false; // ...
    // }, 800)
    // 接收图书版本、年级、学科、城市
    app.isFinishInitData(() => {
      this.handleQueryBookCommentList(this.data.bookId);
      // 页面显示时调用获取图书详情
      this.handleQueryBookDetail(this.data.bookId)
    })
  },
  // 页面滚动触发的事件
  onPageScroll(e) {
    // 如果滚动的高度大于页面滚动页面显示 `返回顶部` 
    // 初始是进入else this.once=false，满足条件后为true
    if (e.scrollTop > this.data.screenHeight) {
      if (!this.once) {
        this.setData({
          isVisibleButton: true
        })
        this.once = true;
      }
    } else {
      this.setData({
        isVisibleButton: false
      })
      this.once = false;
    }
  },
  // 转发
  onShareAppMessage: function (menu) {
    return {
      title: '图书教育',
      path: '/pages/bookDetail/index?book_id=' + this.data.bookId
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
    addOrRemoveFav({ type: 0, related_id: this.data.bookId }).then(res => {
      this.setData({
        is_fav: res.is_fav ? true : false
      })
      wx.showToast({
        title: res.is_fav ? '收藏成功' : '取消收藏成功', // 如果有res.is_fav显示收藏成功？
        icon: 'success',
        duration: 1000,
        mask: true
      })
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
      getBookDetail_2({
        book_id
      }).then(res => {
        // 适用地区
        let citys = [];
        // 遍历城市列表和city_ids列表，如果city_ids中的数据和城市列表中的某一个city_id相同就添加到数组中
        // 再将数组添加到res中，res中的全部数据都是 bookDetail 可以发送到视图显示在页面上
        app.globalData.cityList.map(cityItem => {
          res.city_ids.sort((a, b) => a - b).map(city_id => {
            if (cityItem.city_id == city_id) {
              citys.push(cityItem)
            }
          })
        })
        if (res.city_ids[0] == 370) {
          citys.push({ name: '全国' })
        }
        res.citys = citys;
        if (res.book_type == 3) {
          var book_type = '课程'
        } else if (res.book_type == 2) {
          var book_type = '图书'
        }
        app.globalData.gradeList.map(grade => {
          if (grade.grade_id == res.grade_id) {
            res.gradeName = grade.name
          }
        })
        app.globalData.subjects.map(subject => {
          if (subject.subject_id == res.subject_id) {
            res.subjectName = subject.name
          }
        })
        wx.reportAnalytics('book_enter_page', {
          book_name: res.title,
          book_id: this.data.bookId,
        });
        this.setData({
          bookDetail: res,
          book_type,
          is_fav: res.is_fav > 0 ? true : false
        })
        // 隐藏提示框
        if (wx.hideLoading) wx.hideLoading()
        // 获取图书资源
        if (res.has_ex > 0) {
          this.handleQueryBookResourceList(book_id)
        }
        // 如果 has_online_test > 0 有在线测评
        if (this.data.bookDetail.has_online_test > 0) {
          this.handleQuerygetOnlineTest(book_id)
        }
      }, error => {
        if (wx.hideLoading) wx.hideLoading()
        Event.initShowToast(error, this);
      })
  },
  // 获取听力课资源
  handleQueryBookResourceList(book_id) {
    getBookResourceList({
      book_id
    }).then(res => {
      this.resource_base = [];
      for (var i = 0; i < res.resource.length; i++) {
        for (var i = 0; i < res.resource.length; i++) {
          var re = res.resource[i];
          if (this.resource_base.findIndex(e => e.type_id == re.type_id) == -1) {
            if (re.show_num) {
              re.name = re.show_num + ' ' + re.name;
            }
            if (re.is_all == 1) {
              this.resource_base.push({
                downloadAll: re,
                type_id: re.type_id,
                type_name: re.type_name,
                book_resource: [],
              });
            } else {
              this.resource_base.push({
                type_id: re.type_id,
                type_name: re.type_name,
                book_resource: [re],
              });
            }
          } else {
            for (var j = 0; j < this.resource_base.length; j++) {
              var dj = this.resource_base[j];
              if (dj.type_id == re.type_id) {
                if (re.show_num) {
                  re.name = re.show_num + ' ' + re.name;
                }
                if (re.is_all == 1) {
                  dj.downloadAll = re
                }
                if (dj.book_resource.length > 9) {
                  dj.isShowMore = true;
                  break;
                } else {
                  dj.isShowMore = false;
                }
                if (re.is_all != 1) {
                  dj.book_resource.push(re);
                }
              }
            }
          }
        }

      }
      /**
       * author wsq
       * time 19.1.15
       * 页面显示增值资料的数量
       */
      var num = []
      this.resource_base.forEach(item => {
        // e.currentTarget.dataset.item.type_id与两个分类的数组中的type_id相同就把相同的元素添加到 book_resource 中显示
        num = res.resource.filter(res_item => {
          return item.type_id == res_item.type_id
        })
        item.num = num.length
      })
      this.setData({
        bookRecource: this.resource_base,
        resource: res.resource,
      })
    })
  },
  // 在线测评
  handleQuerygetOnlineTest(book_id) {
    getOnlineTest({
      book_id
    }).then(res => {
      // ........TODO:picker是否显示     
      // // 多课
      if (res[0].subject_name == '全科' || res[0].subject_name == '') {
        var list = res[0].online_test_subject_name.split(',');
        this.setData({
          subject_arr: list,
          online_test: res,
        })
        return;
      } else {
        this.setData({
          subject_arr: [],
          online_test: res,
        })
      }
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
        item.reply.forEach(reply_item => {
          if (new Date().getTime() - new Date(reply_item.create_time).getTime() < 7200000) {
            reply_item.create_time = '刚刚'
            return;
          }
          reply_item.create_time = dateFormat(reply_item.create_time, 'YYYY-MM-DD HH:mm')
        })      
      })
      this.setData({
        commentList: res
      })
      if (wx.hideLoading) wx.hideLoading()
    }, error => {
      if (wx.hideLoading) wx.hideLoading()
      Event.initShowToast(error, this);
    })
  },
  // 写评论
  handleLeaveWord() {
    if (this.data.bookDetail) {
      this.setData({
        is_leave_comment: true
      })

      // Event.freeze不能重复点击
      // Event.freeze(() => {
      //   // 跳转到写评论页面
      //   wx.navigateTo({
      //     url: '../comment/index?book_id=' + this.data.bookId + '&title=' + this.data.bookDetail.title,
      //   })
      // })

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
      wx.showToast({
        title: '评论成功!',
        icon: 'succes',
        duration: 1000,
        mask: true
      })
      that.handleQueryBookCommentList(that.data.bookId)
      this.setData({
        is_leave_comment: false
      })
      this.onload()
    }, error => {
      Event.initShowToast(error, this);
      this.setData({
        is_leave_comment: false
      })
    })
  },
  // 根据文件类型跳转到不同页面
  handleClickItem(e) {
    var item = e.currentTarget.dataset.item;
    //type_id为36跳转图书英语小程序
    if(item&&item.type_id==36){
      wx.navigateToMiniProgram({
        appId:"wx80d8185838552fb3",
        path:item.download_url,
        fail:function(e){
          console.log(e)
        },
      })
      return false
    }
    // 获取页面data-item传的数据
    app.globalData.userInfo = {}
    app.getUserInfoFunc((data, type) => {
      /**
       * time19.6.25
       * author wsq
       * 晓婷提需求去掉手机号验证
       */
      // if (data.phone == '') {
      //   this.setData({
      //     is_show_bind_phone: true
      //   })
      // } else {
       
        var url = item.download_url;
        var resource_id = item.resource_id;
        if (url == '') {
          wx.showToast({
            title: '课程尚未开放，请稍后再试',
            icon: 'none',
            duration: 1000
          })
        }
        setResourceReadLog({
          token: wx.getStorageSync('token'),
          resource_id
        }).then(res => {

        }).catch(err => {
          Event.initShowToast(err, this);
        })
        // 不需要兑换、兑换后获取免费增值、兑换后获取所有增值
        if (this.data.bookDetail.ex_role == 0) {
          this.urlFilter(url, item);
        } else if (this.data.bookDetail.ex_role == 1) {
          if (this.data.bookDetail.is_verify == 1) {
            this.urlFilter(url, item);
          } else {
            wx.showToast({
              title: this.data.bookDetail.has_verify_code == 1 ? '请先验证' : this.data.bookDetail.has_verify_code == 2 ? '请先兑换' : '',
              icon: 'none',
              duration: 1000
            })
            return;
          }
        } else if (this.data.bookDetail.ex_role == 2) {
          if (this.data.bookDetail.is_verify == 1) {
            this.urlFilter(url, item)
          } else {
            wx.showToast({
              title: '请先验证',
              icon: 'none',
              duration: 1000
            })
            return;
          }
        }
      // }
    })
    
    // 跳转播放页面
    // this.urlFilter(url, item)

  },
  // 按文件后缀去跳转到指定的页面
  urlFilter(url, item) {
    var videoReg = /(.mp4)$/;
    if (videoReg.test(url) && item.type_id == 21) {
      this.setData({
        video_url: item.download_url,
        video_state: true
      })
      return;
    }
    Event.freeze(() => {
      // 如果是以http开头的跳转页面
      var liveReg = /(rtmp)/;
      if (liveReg.test(url)) {
        // 关掉直播  因为审核不通过
        // wx.navigateTo({
        //   url: '../video/video?islive=1&resource_id=' + item.resource_id + '&book_id=' + this.data.bookId + '&type_id=' + item.type_id
        // })
        return;
      }
      // 如果是以.mp4结尾的跳转页面
      var videoReg = /(.mp4)$/;
      if (videoReg.test(url)) {
        // 关掉直播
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
          url: '../downloadZip/index?resource_id=' + item.resource_id + '&book_id=' + this.data.bookId
        })
        return;
      }

      var wordReg = /(.doc|.docx|.pdf|.DOC|.DOCX|.PDF)$/;
      if (wordReg.test(url)) {
        wx.navigateTo({
          url: '../try/index?page_name=文档&resource_id=' + item.resource_id + '&book_id=' + this.data.bookId + '&need_new_page=1'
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
    })
  },
  /**
   * author wsq
   * time 19.1.14
   * 视频节点
   */
  handleTimeUp(e) {
    wx.setStorageSync('currentTime', e.detail.currentTime)
  },
  // 获取输入的验证码
  handleGetInputValue(e) {
    this.setData({
      code: e.detail.value
    })
  },
  // 验证
  handleValidate() {
    // 如果验证码是空的
    if (this.data.code.split('').every(item => item == ' ')) {
      wx.showToast({
        title: '请输入防伪码',
        icon: 'success',
        duration: 1000
      })
      return;
    }
    // 防伪码值字母和数字
    var re = new RegExp(/^[A-Za-z0-9]/);
    if (!re.test(this.data.code)) {
      Event.initShowToast('防伪码只能是数字或字母', this);
      return false;
    }

    this.setData({
      isLoading: true
    })
    // 把所有的空格去掉
    let code = this.data.code.replace(/[' ']/g, '');

    // 根据subject_name获取subject_id
    // let subject = app.globalData.subjects
    //   && app.globalData.subjects.find(item => item.name == this.data.subjectName)
    // let subject_id;

    // if (subject) {
    //   subject_id = subject.subject_id;
    // }

    let codeState = {
      // 旧验证码
      16: () => {
        /**
         * author wsq
         * time19.1.30
         * 删掉16位验证码
         */
        wx.showToast({
          title: '官网升级中,16位验证码验证功能暂时关闭',
          icon: 'none',
          duration: 2000
        })
        this.setData({
          is_show_modal_bg: false,
          isShowModal: false
        })
        return;
      },
      // 新验证码 10位的
      10: () => {
        // 如果有验证码
        if (this.data.bookDetail.has_verify_code == 1) {
          bookVerifyByWxLP({
            code: code,
            book_id: this.data.bookId,
            subject_id: this.data.bookDetail.subject_id
          }).then(res => {
            // 显示弹框
            /**
             * author wsq
             * time 19.1.31
             * 图书验证成功日志
             */
            setTljyWxaLog({
              event_name: "function_done",
              event_value: 'zbyz_success',
              event_args: this.data.bookId
            }).then(res => {
              console.log(res)
            })
            /**
             * author wsq
             * time 19.1.31
             * 如果有book_coupon 那么说明有优惠券赠送
             */
            if (!!res.book_coupon && res.book_coupon.length != 0) {
              this.setData({
                is_has_coupon: true
              })
            }
            if (res.hits > 11) {
              this.handlePopupManager(res);
            } else if (res.hits > 1 && res.hits < 11) {
              wx.showModal({
                title: '提示',
                showCancel: false,
                content: '该图书为正版，且已被验证',
              })
              this.setData({
                isShowModal: false,
                isLoading: false,
              })
            } else {
              this.setData({
                isLoading: false,
                validateShowModal: true,
                is_show_modal_bg: true
              })
            }
          }).catch(error => {
            this.setData({
              isLoading: false,
              valRes: {
                title: '图书验证失败',
                content_arr: [`很遗憾，您的图书疑似盗版`, `请您检查图书防伪码是否正确`],
                status: 0
              },
              validateShowModal: false,
              is_show_modal_bg: true
            })
          })
          return;
        } else {
          // 如果没有验证码
          getExByCode({
            code: code,
            book_id: this.data.bookId,
          }).then(res => {
            wx.showToast({
              title: '兑换成功',
              icon: 'success',
              duration: 1000
            })
            // 验证成功后重新获取图书详情
            this.handleQueryBookDetail(this.data.bookId)
            this.setData({
              isLoading: false,
              isShowModal: false,
              is_show_modal_bg: false
            })
          })
            .catch(error => {
              this.setData({
                isLoading: false,
                isShowModal: false,
                is_show_modal_bg: false
              })
              // console.log(error);
              if (error == '兑换码错误') {
                wx.showModal({
                  title: '提示信息',
                  content: '请确认使用的是配套增值卡背面的验证码！',
                  showCancel: false
                })
              } else {
                Event.initShowToast(error, this);
              }
            })
        }
      }
    }
    // 根据code的长度调用方法
    if (codeState[code.length]) {
      codeState[code.length]()
    } else {
      Event.initShowToast('防伪码格式不正确', this);
      this.setData({
        isLoading: false
      })
    }
  },
  // 显示验证提示弹窗
  handlePopupManager(res) {
    this.setData({
      valRes: {
        title: '该防伪码验证次数过多',
        content_arr: [`该防伪码已验证${res.hits}次`, `请确认是否本人操作`],
        status: 0
      },
      validateShowModal: false,
      is_show_modal_bg: true,
    })
    this.handleQueryBookDetail(this.data.bookId)
    this.setData({
      isLoading: false,
      isShowModal: false,
      // is_show_modal_bg: true
    })
  },
  // 显示图书验证弹窗
  handleShowModal(e) {
    // if(e.currentTarget.dataset.hasvcode == 0){
    //   wx.showModal({
    //     title: '提示',
    //     showCancel: false,
    //     content: '该图书为18版图书, 如需领取增值内容, 请进入小程序搜索图书名, 领取。',
    //   })
    //   return 
    // }

    this.setData({
      isShowModal: true,
      // is_show_modal_bg: true
    })
  },
  // 关闭验证结果弹框
  closeValRes() {
    this.setData({
      is_show_modal_bg: false
    })
  },
  closeValResSuccess () {
    // app.getUserInfoFunc((data, type) => {
    //   if (data.phone == '') {
    //     this.setData({
    //       is_show_bind_phone: true
    //     })
    //     return;
    //   }
    // })
    this.setData({
      is_show_modal_bg: false,
      isShowModal: false
    })
    this.handleQueryBookDetail(this.data.bookId)
  },
  // 滚动到指定的增值列表
  scrollLocation(e) {
    // console.log(e)
    let that = this;
    // 查询信息
    if (wx.createSelectorQuery) {
      var query = wx.createSelectorQuery()
      // 选择查询的节点、添加节点的位置、滚动到节点的上边界
      query.select('.scroll-location' + e.currentTarget.dataset.item.type_id).boundingClientRect(function (rect) {
        wx.pageScrollTo({
          scrollTop: rect.top
        })
      }).exec();
    }
  },
  // 关闭验证弹窗
  close() {
    this.setData({
      isShowModal: false,
      // is_show_modal_bg: false
    })
  },
  // 查看更多
  handleMore(e) {
    var total_resource_base = this.data.bookRecource.map(item => {
      // e.currentTarget.dataset.item.type_id与两个分类的数组中的type_id相同就把相同的元素添加到 book_resource 中显示
      if (item.type_id == e.currentTarget.dataset.item.type_id) {
        item.isShowMore = false;

        item.book_resource = this.data.resource.filter(item1 => item1.type_id == e.currentTarget.dataset.item.type_id && item1.is_all != 1)
      }
      return item;
    })
    this.setData({
      bookRecource: total_resource_base
    })
  },
  // 前往在线测评
  gotoOnlineExam() {
    let that = this;
    // 如果有验证码但是没有验证的提示未验证
    if (this.data.bookDetail.has_verify_code > 0 && this.data.bookDetail.is_verify == 0) {
      wx.showModal({
        title: '提示',
        content: '该图书未验证，验证之后可以前往在线测评~',
        success: function (res) {
          if (res.confirm) {
            that.setData({
              isShowModal: true,
              // is_show_modal_bg: true
            })
          } else if (res.cancel) { }
        }
      })
      return;
    }

    if (this.data.subject_arr.length == 0) {
      var online_test = this.data.online_test[0];
      // 添加记录
      this.addLog({
        book_id: this.data.bookId,
        online_test_book_id: online_test.online_test_book_id,
        subject_name: online_test.subject_name
      })
      // 设置全局的url，需要展示在 ../webViewPage/webViewPage 页面上
      if (online_test.online_test_type == 0) {
        app.globalData.url = "https://tl.521ke.com/tianli38t/tianliPaper/testPaperList/" + online_test.online_test_book_id + "/?subName=" + encodeURI(online_test.subject_name)
      } else {
        app.globalData.url = "https://tl.521ke.com/tianli38t/tianliExercises/bookContList/" + online_test.online_test_book_id + "/?subName=" + encodeURI(online_test.subject_name)
      }

      wx.navigateTo({
        url: '../webViewPage/webViewPage?hasUrl=1'
      })
    }
  },
  // 是否验证该科目
  bindPickerChange(e) {
    app.globalData.noLoading = true;
    var online_test = this.data.online_test[0];

    // 无防伪码或者已经验证过的学科直接去在线测评
    this.addLog({
      book_id: this.data.bookId,
      online_test_book_id: online_test.online_test_book_id,
      subject_name: this.data.subject_arr[e.detail.value]
    })
    let that = this;
    // 如果有验证码但是没有验证的提示未验证
    if (this.data.bookDetail.has_verify_code > 0 && this.data.bookDetail.is_verify == 0) {
      wx.showModal({
        title: '提示',
        content: '该图书未验证，验证之后可以前往在线测评~',
        success: function (res) {
          if (res.confirm) {
            that.setData({
              isShowModal: true,
            })
          } else if (res.cancel) { }
        }
      })
      return;
    }
    if (online_test.online_test_type == 0) {
      app.globalData.url = "https://tl.521ke.com/tianli38t/tianliPaper/testPaperList/" + online_test.online_test_book_id + "/?subName=" + encodeURI(this.data.subject_arr[e.detail.value])
    } else {
      app.globalData.url = "https://tl.521ke.com/tianli38t/tianliExercises/bookContList/" + online_test.online_test_book_id + "/?subName=" + encodeURI(this.data.subject_arr[e.detail.value])
    }
    // console.log(app.globalData.url)
    wx.navigateTo({
      url: '../webViewPage/webViewPage?hasUrl=1'
    })
  },
  // 添加纪录
  addLog(payload) {
    addOnlineTestLog({
      book_id: payload.book_id,
      online_test_book_id: payload.online_test_book_id,
      subject_name: payload.subject_name
    })
      .then(res => {

      })
      .catch(error => {

      })
  },
  // 置顶
  gotoTop() {
    wx.pageScrollTo({
      scrollTop: 0
    })
  },
  // 前往抽奖页
  gotoFeedback() {
    // let that = this;
    // if (this.data.bookDetail.has_verify_code > 0 && this.data.bookDetail.is_verify == 0) {
    //   wx.showModal({
    //     title: '提示',
    //     content: '该图书未验证，验证之后可以前往在线测评~',
    //     success: function (res) {
    //       if (res.confirm) {
    //         that.setData({
    //           isShowModal: true
    //         })
    //       } else if (res.cancel) { }
    //     }
    //   })
    //   return;
    // }

    // 判断是否有未领取的奖品
    var that = this;
    let feedackData = wx.getStorageSync('feedbackData');
    // 如果storage里有信息，能取到isFinishedDraw且feedackData.reward.reward_id !== 1提示有奖品
    if (wx.getStorageInfoSync) {
      if (wx.getStorageSync('isFinishedDraw') == '' && feedackData && feedackData.reward.reward_id !== 1) {
        var that = this;
        wx.showModal({
          title: '提示',
          content: '您有奖品未领取',
          confirmText: '去领',
          cancelText: '不领',
          success: function (res) {
            if (res.confirm) {
              Event.freeze(() => {
                wx.navigateTo({
                  url: '../bookFeedBack/index?book_id=' + that.data.bookId
                })
              })
            } else if (res.cancel) {
              // wx.showModal({
              //   title: '提示',
              //   content: '真的不领吗？点击“确定”后，将不能进入领取界面，视为放弃领取奖品',
              //   success: function(res1){
              //     if(res1.confirm){

              // 如果不领取奖励，feedbackData、isFinishedDraw為空
              wx.setStorage({
                key: 'feedbackData',
                data: ''
              })
              wx.setStorage({
                key: 'isFinishedDraw',
                data: ''
              })
              Event.freeze(() => {
                wx.navigateTo({
                  url: '../bookFeedBack/index?book_id=' + that.data.bookId
                })
              })
              //     } else if(res1.cancel){
              //     }
              //   }
              // })
            }
          }
        })
      } else {
        Event.freeze(() => {
          wx.navigateTo({
            url: '../bookFeedBack/index?book_id=' + this.data.bookId
          })
        })
      }
    }
  },
  handleGoToBind() {
    wx.navigateTo({
      url: "/pages/bindPhone/index"
    })
  },
  // closeBindPhone() {
  //   this.setData({
  //     is_show_bind_phone: false
  //   })
  // },
  handleCloseModal () {
    this.setData({
      is_has_coupon: false
    })
  }
})