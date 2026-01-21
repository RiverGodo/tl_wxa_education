// component/couponItem/couponItem.js
import { obtainCoupon } from '../../utils/coupon.js'
import * as Event from '../../utils/eventConfig.js'
import {
  dateFormat
} from '../../utils/util'
Component({

  /**
   * 页面的初始数据
   */
  data: {
    is_obtain_coupon: false,    // 是否成功领取优惠券
    is_buy_coupon: false,
    is_change: false
  },
  properties: {
    myCouponList: {
      type: Array,
      observer(newVal, oldVal, changedPath) {
        this.handleExpired(newVal)
      }
    },
    is_get_coupon: {
      type: Number,
      observer(newVal, oldVal, changedPath) {
        if (newVal == 2) {
          this.setData({
            is_buy_coupon: true
          })
        } else if (newVal == 3) {
          this.setData({
            is_buy_coupon: false
          })
        }
      }
    }
  },
  methods: {
    handleObtainCoupon (e) {
      let item = e.currentTarget.dataset.item
      if (this.data.is_get_coupon == 1 && item.obtain_count == 0) { 
        obtainCoupon({
          coupon_id: item.id
        }).then(res => {
          this.setData({
            is_obtain_coupon_success: true
          })
          setTimeout(() => {
            this.setData({
              is_obtain_coupon_success: false
            })
          },1000)
        }).catch(error => {
          wx.showToast({
            title: '已领取过',
            icon: 'none',
            duration: 2000
          })
          Event.initShowToast(error, this);
        })
        this.data.myCouponList.forEach(coupon_item => {
          if (item.id == coupon_item.id) {
            coupon_item.obtain_count = 1
          }
        })
        this.setData({
          myCouponList: this.data.myCouponList
        })
      } else if (this.data.is_get_coupon == 2) {
        
      } else {
        /**
         * author wsq
         * time 19.1.2
         * 添加筛选条件，如果是群可通用的时候加上无用的ids参数，其他参数是传到页面显示满~减~
         */
        if (item.type == 2) {
          wx.navigateTo({          
            url: '/pages/couponClass/couponClass?subject_id='+item.subject_id+'&limited_amount='+item.limited_amount+'&discount_amount='+ item.discount_amount
          })
        } else if (item.type == 3) {
          wx.navigateTo({
            url: '/pages/couponClass/couponClass?id=' + item.id + '&limited_amount=' + item.limited_amount + '&discount_amount=' + item.discount_amount
          })
        } else {
          wx.navigateTo({
            url: '/pages/couponClass/couponClass' + '?ids=1&limited_amount=' + item.limited_amount + '&discount_amount=' + item.discount_amount
          })
        }
      }
    },
    handleHasChange (e) {
      let item = e.currentTarget.dataset.item
      this.data.myCouponList.forEach(coupon_item => {
        if (coupon_item.user_coupon_id == item.user_coupon_id) {
          coupon_item.is_change = true
          setTimeout(() => {
            this.triggerEvent('myevent', { coupon_id: coupon_item.id, is_show_coupon:false}) //myevent自定义名称事件，父组件中使用
          },500)
        } else {
          coupon_item.is_change = false
        }
      })
      this.setData({
        myCouponList: this.data.myCouponList
      })
    },
    handleExpired (data) {
      data.forEach(item => {
        var strtime = dateFormat(item.end_date,'YYYY-MM-DD HH:mm:ss');//时间转换
        var date1 = new Date(strtime);
        var date2 = new Date();    //  现在的时间
        item.is_expired = date1 < date2 ? true : false;
      })
      this.setData({
        myCouponList: data
      })
    }
  }
})