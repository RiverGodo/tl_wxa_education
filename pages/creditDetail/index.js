// pages/creditDetail/index.js
import { getPointLog } from '../../utils/user_info.js'
import { getPointFromLK9, canGetPointListFromLK9, getPointFromLK9ById} from '../../utils/user_asset.js'
import * as Event from '../../utils/eventConfig.js'
const app = getApp();
import {
  dateFormat
} from '../../utils/util'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    data: '',
    my_point:0,
    given_point:0,
    can_get_point_list:[],
    base_str:"学币",
    base_type:"money",
    is_show: false,
    is_show_bind_phone: false,
    need_init:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var str = "学币";
    if (options.type == "money"){
      var str = "学币";      
    }
    if (options.type == "score") {
      var str = "学分";
    }
    this.setData({
      base_str: str
    })
    this.init();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    Event.release();
    this.data.need_init && this.init();
    this.setData({
      is_show_bind_phone: false
    })
  },
  /**
   * 初始化数据
   */
  init:function(){
    //获取学分
    app.globalData.userInfo = {}
    app.getUserInfoFunc((data, type) => {
      if (this.data.base_str == "学币"){
        console.log(data)
        this.setData({
          my_point: data.money
        })
      }
      if (this.data.base_str == "学分") {
        this.setData({
          my_point: data.give_point
        })
        //获取可领取学分列表
        canGetPointListFromLK9()
        .then(res =>{
          console.log(res);
          if (res != 0) {
            res.forEach(item => {
              item.create_time = dateFormat(item.create_time, 'YYYY-MM-DD HH:mm:ss');
            })
          }
          this.setData({
            can_get_point_list: res
          })
        })
      }
    })
    //学分,学币明细
    getPointLog(this.data.base_str).then(res => {
      res.forEach(item => {
        item.create_time = dateFormat(item.create_time, 'YYYY-MM-DD HH:mm:ss');
        if (item.value < 0) {
          item.is_show = true
        } else {
          item.value = '+' + item.value
        }
      })
      this.setData({
        data: res
      })
    })
  },
  goChange:function(e){
    var key = e.currentTarget.dataset.key;
    //重复点击
    Event.freeze(() => {
      //获取用户信息
      app.globalData.userInfo = {}
      app.getUserInfoFunc((data, type) => {
        //判断手机号绑定
        if (data.phone == '') {
          this.setData({
            is_show_bind_phone: true
          })
          Event.release();
        } else {
          wx.navigateTo({
            url: '/pages/exchangeCredit/index',
          })
          //返回需要初始化
          this.setData({
            need_init:true
          })
          Event.release();
        }
      });
    });
  },
  /**
   * 展示学分、学币说明信息
   */
  showDetailModal:function(){
    if (this.data.base_str == "学币") {
      var str =  "学币可抵扣现金（1学币＝1元），可通过充值卡充值，学币余额不可提现。";
    }
    if (this.data.base_str == "学分") {
      var str = "学分可抵扣现金（100学分=1元），学分使用数量上限不得超过每笔订单实付金额的50%。";
    }
    wx.showModal({
      title: this.data.base_str+'说明',
      content: str,
      showCancel: false,
      confirmText:"知道了"
    });
  },
  /**
   * 获取联考学分
   */
  getLianKaoPoint:function(e){
    var order_id = e.currentTarget.dataset.order;    
    //获取数据
    getPointFromLK9ById({ 'order_id': order_id})
      .then(
        res => {
          console.log(res);
          this.setData({
            given_point: res
          });
          // wx.showModal({
          //   title: '提示',
          //   content: '领取成功！',
          //   showCancel: false
          // });
          this.init();
          Event.release();
        },
        err => {
          Event.release();
          wx.showModal({
            title: '提示',
            content: err,
            showCancel: false
          });
        }
      );
  },
  handleGoToBind() {
    console.log(111)
    wx.navigateTo({
      url: "/pages/bindPhone/index"
    })
    this.setData({
      is_show_bind_phone: false
    })
  },
  closeBindPhone() {
    this.setData({
      is_show_bind_phone: false
    })
  },
  closeModal:function(){
    this.setData({
      given_point:0
    });
  },
  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
  
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
  
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {
  
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
  
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
  
  }
})