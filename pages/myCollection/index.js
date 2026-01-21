import { getMyFav } from '../../utils/user_info.js'
import * as Event from '../../utils/eventConfig.js'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    idx: 1,
    favListen: null,
    favResourse: null,
    animationData: {},
    rpx: '',
    screenHeight: 0,
    isVisibleButton: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onShow: function (options) {
    this.handleQueryFavList();
    var animation = wx.createAnimation({
      transformOrigin: "50% 50%",
      duration: 300,
      timingFunction: "ease",
      delay: 0
    })
    this.animation = animation
    // 获取系统信息
    wx.getSystemInfo({
      success: res => {
        let rpx = 1 * (res.windowWidth * res.pixelRatio) / (750 * res.pixelRatio);
        this.setData({
          rpx: rpx
        })
      }
    })
  },
  onPageScroll: function (e) {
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
  handleChangeSubTab(e) {
    this.animation.translateX(0).step()
    this.setData({
      idx: 1,
      animationData: this.animation.export(),
    })
  },
  handleChangeBookTab(e) {
    this.animation.translateX(190*this.data.rpx).step()
    this.setData({
      idx: 2,
      animationData: this.animation.export()
    })
  },

  // 获取收藏列表
  handleQueryFavList() {
      wx.showLoading({
        title: "加载中..."
      })
    getMyFav().then(res => {
      this.setData({
        favListen: res.resource.filter(item => item.type_id == 9),
        favResourse: res.resource.filter(item => item.type_id != 9)
      })
      if(wx.hideLoading) wx.hideLoading();
    }, error => {
      if(wx.hideLoading) wx.hideLoading();
      Event.initShowToast(error, this);
    })
  },
  // 点击跳转到资源展示页
  handlecanview(e) {
    var item = e.currentTarget.dataset.item;
    var url = item.resource_download_url;

    var audioReg = /(.mp3|.wav|.wma|.asf|.MP3|.WAV|.WMA|.ASF)$/;
    var zipReg = /(.zip|.rar|.tar|.jar|.bz2|.gzip|.ZIP|.RAR|.TAR|.JAR|.BZ2|.GZIP)$/;
    var wordReg = /(.doc|.docx|.pdf|.DOC|.DOCX|.PDF)$/;
    
    Event.freeze(function () {
      if (audioReg.test(url)) {
        wx.navigateTo({
          url: '../try/index?page_name=听力&resource_download_url=' + item.resource_download_url + '&resource_name=' + item.resource_name + '&type_name=' + item.type_name + '&resource_id=' + item.resource_id
        })
        return ;
      }
    
      if (wordReg.test(url)) {
        wx.navigateTo({
          url: '../try/index?page_name=文档&resource_download_url=' + item.resource_download_url + '&resource_name=' + item.resource_name + '&type_name=' + item.type_name + '&need_new_page=1' + '&resource_id=' + item.resource_id
        })
        return ;
      } 
      
      if (zipReg.test(url)) {
        wx.navigateTo({
          url: '../downloadZip/index?resource_download_url=' + item.resource_download_url + '&res_name=' + item.resource_name + '&resource_id=' + item.resource_id + '&type_name=' + item.type_name
        })
        return ;
      }
    })
  },
  // 置顶
  gotoTop() {
    // wx.pageScrollTo({
    //   scrollTop: 0
    // })
    this.setData({
      toView: 'book_img'
    })
  },
  touchstart: function (e) {
    this.setData({
      startX: e.changedTouches[0].clientX,
      startY: e.changedTouches[0].clientY
    })
  },
  //滑动事件处理
  touchmove: function (e) {
    let ids = e.currentTarget.dataset.id;
    let startX = this.data.startX,//开始X坐标
      startY = this.data.startY,//开始Y坐标
      touchMoveX = e.changedTouches[0].clientX,//滑动变化坐标
      touchMoveY = e.changedTouches[0].clientY;//滑动变化坐标
    let move = touchMoveX - startX;
    let moveY = touchMoveY - startY;
    if (move < -80 && moveY < 80) {  // 向右
      if (ids == 1) {
        this.handleChangeBookTab()
      }
    } else if (move > 80 && moveY > -80) {
      if (ids == 2) {
        this.handleChangeSubTab()
      }
    }
  }
})