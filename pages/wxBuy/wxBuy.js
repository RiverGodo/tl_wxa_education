// pages/wxBuy/wxBuy.js
import * as buySubject from '../../utils/book_buy.js'
import * as Event from '../../utils/eventConfig.js'
import {
  getBookDetail_2,
} from '../../utils/book.js'
import {
  dateFormat
} from '../../utils/util'
import { getMyCouponList } from '../../utils/coupon.js'
Page({

  /**
   * 页面的初始数据
   */
  data: {
    bookId: '',
    bookDetail: '',
    pointInfo: '',
    can_use_point: '',
    is_wx_pay: false,
    is_change_off: false,
    is_get_coupon: 2,    // 支付时使用的使用
    is_show_coupon: false, // 显示选择优惠券
    is_show_madel: false,
    buttonClicked: false // 连点
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    this.setData({
      bookId: options.book_id,
      is_change_off: false,
      coupon_ids: options.coupon_ids.split('、')
    })
    this.handleQueryBookDetail().then((data) => {
      this.handleGetMyCouponListFunc().then(res=> {
        this.handleChangeUseCoupon(this.data.coupon_ids)
      })
    })
    this.handleGetUserPointInfo()
  },
  onShow () {
    // 获取系统信息
    wx.getSystemInfo({
      success: res => {
        let rpx = 1 * (res.windowWidth * res.pixelRatio) / (750 * res.pixelRatio);
        this.setData({
          rpx: rpx
        })
      }
    })
    var animation = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 400,
      timingFunction: "linear",
      delay: 0
    })
    this.animation = animation
  },
  /**
   * author wsq
   * time 18.12.27
   * 获取图书详情，使用Promise为了使用优惠券
   */
  handleQueryBookDetail(book_id) {
    return new Promise ((reslove,resject) => {
      wx.showLoading({
        title: '加载中',
      })
      this.setData({
        is_show_madel: true
      })
      getBookDetail_2({
        book_id: this.data.bookId
      }).then(res => {
        let bookDetailCopy = Object.assign([],res)
        this.setData({
          bookDetail: res,
          bookDetailCopy
        })
        reslove(res)
      }, error => {
        resject()
        Event.initShowToast(error, this);
      })
    })
  },
  // 用户积分
  handleGetUserPointInfo() {
    var that = this;
    buySubject.user_point_info({
      token: wx.getStorageSync('token'),
      book_id: this.data.bookId
    }).then(res => {
      res.is_reduce = false;
      res.is_add = true;
      that.setData({
        pointInfo: res,
        can_use_point: res.can_use_point
      })
    }).catch(error => {
      Event.initShowToast(error, this);
    })
  },
  // 立即报名
  handlebuy() {
    Event.buttonClicked(this);
    var that = this;
    var point = 0;
    if (this.data.is_change_off) {
      point = this.data.pointInfo.can_use_point
    } else {
      point = 0
    }
    buySubject.mix_wx_buy({
      token: wx.getStorageSync('token'),
      book_id: this.data.bookId,
      use_point: point,
      use_money: 0,
      user_coupon_id: this.data.couponInfo.user_coupon_id ? this.data.couponInfo.user_coupon_id : ''
    }).then(res => {
      wx.requestPayment({
        'timeStamp': res.timeStamp,
        'nonceStr': res.nonceStr,
        'package': res.package,
        'signType': res.signType,
        'paySign': res.paySign,
        'success': function(pay_res) {
          buySubject.wx_order({
            token: wx.getStorageSync('token'),
            order_id: res.order_id
          }).then(order_res => {
            console.log(order_res)
          })
          wx.showToast({
            title: '支付成功',
            icon: 'success',
            success: function() {
              wx.navigateTo({
                url: '../subjectDetail/subjectDetail?book_id=' + that.data.bookId + '&my_class=my_class'
              })
            }
          })
        }
      })
    }).catch(error => {
      wx.showToast({
        title: error,
        icon: 'none',
      })
      Event.initShowToast(error, this);
    })
  },
  handleBindInput(e) {
    if (e.detail.value >= this.data.can_use_point) {
      this.data.pointInfo.can_use_point = this.data.can_use_point;
      this.setData({
        pointInfo: this.data.pointInfo
      })
      return;
    }
    this.data.pointInfo.can_use_point = e.detail.value;
    this.setData({
      pointInfo: this.data.pointInfo
    })
  },
  handleBindChange(e) {
    this.setData({
      is_change_off: e.detail.value
    })
  },
  /**
   * author wsq
   * time 18.12.27
   * 筛选能使用的优惠券
   */
  handleGetMyCouponListFunc() {
    return new Promise((reslove,resject) => {
      getMyCouponList().then(res => {
        res.forEach(item => {
          item.start_date = dateFormat(item.start_date,'YYYY/MM/DD')
          item.end_date = dateFormat(item.end_date,'YYYY/MM/DD')
        })
        this.setData({
          myCouponList: res,
          myCouponListCopy: res,
          myCouponListCopyToo: res
        })
        reslove(res)
      }).catch(err => {
        Event.initShowToast(err, this);
      })
    })
  },
  handleGetCoupon() {
    this.setData({
      myCouponList: this.data.myCouponList,
      is_get_coupon: 2
    })
    this.setData({
      is_show_coupon: true, 
      is_show_madel: true
    })
  },
  handleCouponClose() {
    this.setData({
      is_show_coupon: false,
      is_show_madel: false
    })
  },
  /**
   * author wsq
   * time 18.12.28
   * 子组件传值给父组件
   */
  getCouponId (e) {
    let coupon_id = []
    coupon_id.push(String(e.detail.coupon_id))
    let is_show_coupon = e.detail.is_show_coupon
    this.setData({
      coupon_id,
      is_show_coupon
    })
    this.handleChangeUseCoupon(this.data.coupon_id)
  },
  /**
   * author wsq
   * time 18.12.29
   * 选择可用优惠券和不可用优惠券
   * 思路：
   * 在该课程可以用的优惠券中筛选我的优惠券，
   * 我可用的优惠券中选择减免最大的优惠券
   * 在筛选可用的优惠券的同时在myCouponListCopyToo删除可用优惠券，剩余不可用优惠券
   * 在选择优惠券后实付款相应变化
   */
  handleChangeUseCoupon (e) {
    let ids = 1;
    let data = []
    if (Array.isArray(e)) {
      data = e
    } else {
      ids = e.currentTarget.dataset.ids;
      data = this.data.coupon_ids
    }
    let couponList = []
    let unCouponList = []
    this.data.myCouponListCopy.forEach(item => {
      if (data.indexOf(String(item.id)) > -1 && item.limited_amount <= this.data.bookDetailCopy.price) {
        if (couponList.length == 0) return couponList.push(item)
        if (couponList[0].discount_amount < item.discount_amount) {
          couponList.unshift(item)
        } else {
          couponList.push(item)
        }
      }
      if (data.indexOf(String(item.id)) == -1 || item.limited_amount > this.data.bookDetailCopy.price) {
        return unCouponList.push(item)
      }
    })

    if (ids == 1) {
      this.animation.translateX(0 * this.data.rpx).step()
      this.setData({
        myCouponList: couponList,
        is_get_coupon: 2
      })
    } else {
      this.setData({
        myCouponList: unCouponList,
        is_get_coupon: 3
      })
      this.animation.translateX(400 * this.data.rpx).step()
    }
    if (couponList[0]) couponList[0].is_change = true    // 默认选中的小图标显示
    this.data.bookDetail.price = this.data.bookDetailCopy.price - (couponList[0] ? couponList[0].discount_amount : 0)
    this.setData({
      animationData: this.animation.export(),
      couponInfo: couponList[0] || [],
      bookDetail: this.data.bookDetail,
      my_couponList_length: couponList.length,   // 可用优惠券的数量
      not_coupon_length: unCouponList.length   // 不可用优惠券的数量
    })
    wx.hideLoading()
    this.setData({
      is_show_madel: false
    })
  } 
})