const app = getApp();

import {
  getQuestionList,
  submitAnswer,
  luckDraw,
  getMyReward,
  isAnswerAndDraw
} from '../../utils/book.js'
import {
  bindPhone,
  sendSmsCode
} from '../../utils/user_info.js'
import * as Event from '../../utils/eventConfig.js'

Page({

  /**
   * 页面的初始数据
   */
  data: {
    answerSubmitLoading: false,
    questionnaireId: 1,
    feedBackModal: false,
    rewardModal: false,
    rewardResultModal: false,
    // bindPhoneModal: false,
    getInfo: false,
    thanks: false,
    steps: [true, false, false, false],
    questionList: [],
    rewardName: '',
    rewardList: [
      { id: 1, title: '谢谢参与!', imgsrc: 'https://sfile.tledu100.com/tl-book/wxa/images/cry.jpg' },
      { id: 2, title: '1元话费', imgsrc: 'https://sfile.tledu100.com/tl-book/wxa/images/tlfare1.png' },
      { id: 3, title: '5元话费', imgsrc: 'https://sfile.tledu100.com/tl-book/wxa/images/tlfare5.png' },
      { id: 4, title: '30M流量', imgsrc: 'https://sfile.tledu100.com/tl-book/wxa/images/4g.png' },
      { id: 14, title: '京东3元优惠劵', imgsrc: 'https://sfile.tledu100.com/tl-book/wxa/images/coupon3.png' },
      { id: 15, title: '京东5元优惠券', imgsrc: 'https://sfile.tledu100.com/tl-book/wxa/images/coupon5.png' }],
    rewardId: -1,
    isLoading: false,
    isLoadingSend: false,
    isGetReward: true,
    phone: '',
    smsCode: '',
    hasPhone: '',
    isGet: false,
    isFare: false,
    isLog: false,
    rewardCurrentImg: '',
    couponUrl: '',
    rewardImgs: [{
      id: 4,
      src: 'https://sfile.tledu100.com/tl-book/wxa/images/4g.png'
    }, {
      id: 1,
      src: 'https://sfile.tledu100.com/tl-book/wxa/images/cry.jpg'
    }, {
      id: 14,
      src: 'https://sfile.tledu100.com/tl-book/wxa/images/coupon3.png'
    }, {
      id: 15,
      src: 'https://sfile.tledu100.com/tl-book/wxa/images/coupon5.png'
    }, {
      id: 2,
      src: 'https://sfile.tledu100.com/tl-book/wxa/images/tlfare1.png'
    }, {
      id: 3,
      src: 'https://sfile.tledu100.com/tl-book/wxa/images/tlfare5.png'
    }],
    currentImg: 1,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onShow: function () {
    Event.release();
    app.globalData.noLoading = true;
  },
  onLoad: function (options) {
    this.setData({
      bookId: options.book_id
    })
    let that = this;
    wx.getSystemInfo({
      success: function (res) {
        that.setData({
          screenHeight: res.windowHeight + 'px'
        })
      }
    })
    this.handleGetList(options.book_id);
    setTimeout(() => {
      this.setData({
        feedBackModal: true
      })
    }, 1000)
    app.getUserInfoFunc(res => {
      this.setData({
        hasPhone: res.phone
      })
    })
  },
  onPageScroll(e) {
    if (!this.once) {
      this.setData({
        screenHeight: 'auto'
      })
      this.once = true;
    }
  },
  closeGetInfo() {
    this.setData({
      getInfo: false
    })
  },
  closeResultTip() {
    var reward_index, c;

    c = this.data.rewardList.find((item, index) => index == this.data.currentCard);

    var rewardList = this.data.rewardList.map((item, index) => {
      if (item.id == this.data.rewardResult.reward_id) {
        reward_index = index;
      }
      return item;
    });

    rewardList.splice(this.data.currentCard, 1, { id: this.data.rewardResult.reward_id, title: this.data.rewardResult.reward_name, imgsrc: this.data.rewardList.find(item => item.id === this.data.rewardResult.reward_id).imgsrc })
    rewardList.splice(reward_index, 1, c);

    let steps = [false, false, false, false];
    if (this.data.rewardResult.log_id) {
      this.logId = this.data.rewardResult.log_id
      if (this.data.rewardResult.reward_id == 14 || this.data.rewardResult.reward_id == 15) {
        steps = [false, false, false, true];
      } else {
        steps = [false, true, false, false];
      }
    } else {
      steps = [false, false, true, false]
    }

    wx.setStorage({
      key: 'feedbackData',
      data: {
        currentCard: this.data.currentCard,
        reward_index,
        reward: this.data.rewardResult,
        steps
      }
    });

    this.setData({
      rewardResultModal: false,
      currentCard: -1,
      rewardList
    })
  },
  closeReward() {
    this.setData({
      rewardModal: false
    })
  },
  closeTip() {
    if (this.canClose) {
      this.setData({
        feedBackModal: false
      })
    }
  },
  // 如果未领取或者忘领取奖品
  handleUnFinished() {
    let feedbackdata = wx.getStorageSync('feedbackData');
    if (wx.getStorageSync('isFinishedDraw') == '' && feedbackdata && feedbackdata.reward.reward_id !== 1) {
      var reward_index, c, rewardList;

      c = this.data.rewardList.find((item, index) => index == feedbackdata.currentCard);

      rewardList = this.data.rewardList.map((item, index) => {
        if (item.id == feedbackdata.reward.reward_id) {
          reward_index = index;
        }
        return item;
      });

      rewardList.splice(feedbackdata.currentCard, 1, { id: feedbackdata.reward.reward_id, title: feedbackdata.reward.reward_name, imgsrc: this.data.rewardList.find(item => item.id === feedbackdata.reward.reward_id).imgsrc })
      rewardList.splice(feedbackdata.reward_index, 1, c);
      this.setData({
        rewardModal: true,
        currentCard: -1,
        rewardList,
        couponUrl: feedbackdata.reward.reward_url,
        steps: feedbackdata.steps,
        rotatedCard: feedbackdata.currentCard,
        isGetReward: false,
        rewardId: feedbackdata.reward.reward_id,
        rewardName: feedbackdata.reward.reward_name
      })
    }
  },
  // 获取实体列表
  handleGetList: function (book_id) {
    if (wx.showLoading) {
      wx.showLoading({
        title: '加载中...',
      })
    }

    getQuestionList({
      book_id
    })
      .then(res => {
        this.setData({
          questionList: res.question_arr,
          questionnaireId: res.questionnaire_id
        })
        this.handleisAnswerAndDraw();
      })
      .catch(error => {
        if (wx.hideLoading) wx.hideLoading()
        Event.initShowToast(error, this);
      })
  },
  handleisAnswerAndDraw(c) {
    isAnswerAndDraw({
      book_id: this.data.bookId,
      questionnaire_id: this.data.questionnaireId
    }).then(feedbackState => {
      // draw_state === true -- 可抽奖
      // draw_state === false -- 不可抽奖

      // 先判断有没有没有领过的奖品
      var that = this;
      let feedbackdata = wx.getStorageSync('feedbackData');
      if (wx.getStorageSync('isFinishedDraw') == '' && feedbackdata && feedbackdata.reward.reward_id !== 1) {
        that.handleUnFinished();
      } else {
        if (!feedbackState.finish_questionnaire_state) {
          this.canClose = true;
          if (c) {
            c(false);
          }
        } else {
          if (!this.isFinishOnce) {
            wx.showModal({
              title: '提示',
              content: feedbackState.msg ? feedbackState.msg : '您已经完成过该图书的有奖反馈！',
              showCancel: false,
              success: function (res) { 
                // wx.navigateBack();
                wx.setStorage({
                  key: 'feedbackData',
                  data: ''
                })
                wx.setStorage({
                  key: 'isFinishedDraw',
                  data: ''
                })
              }
            })
            if (wx.hideLoading) wx.hideLoading();
            return;
          }
        }

        if (feedbackState.finish_questionnaire_state && !feedbackState.draw_state) {
          if (!this.isFinished) {
            // 没有抽奖或者已经抽过奖
            wx.showModal({
              title: '提示',
              content: feedbackState.msg ? feedbackState.msg : '您已经完成过该图书的有奖反馈！',
              showCancel: false,
              success: function (res) {
                // wx.navigateBack();
                // wx.navigateBack();
                wx.setStorage({
                  key: 'feedbackData',
                  data: ''
                })
                wx.setStorage({
                  key: 'isFinishedDraw',
                  data: ''
                })
              }
            })
          }

          this.canClose = false;
          if (c) {
            c(true);
          }
        }

        if (feedbackState.finish_questionnaire_state && feedbackState.draw_state) {
          // 可抽奖
          // TODO
          this.setData({
            isLoading: false
          })

          this.canClose = true;
          if (c) {
            c(false);
          }
        }

      }
        if (wx.hideLoading) wx.hideLoading();

    })
      .catch(feedbackError => {
        if (wx.hideLoading) wx.hideLoading();
        Event.initShowToast(feedbackError, this);
      })
  },
  handleGetText(e) {
    this.data.questionList.map(item => {
      if (item.question_id == e.target.dataset.item.question_id) {
        item.option_arr[item.option_arr.length - 1].value = e.detail.value;
        item.option_arr[item.option_arr.length - 1].isChecked = true;
      }
    })
  },
  handleGetPhone(e) {
    this.setData({
      content: e.detail.value
    })
  },
  handleGetPresent(e) {
    let log_id;
    if (this.logId) {
      log_id = this.logId
    }
    // 验证手机号

    if (this.data.content.replace(/(^\s*)|(\s*$)/g, "").length != 11) {
      wx.showToast({
        title: '请输入11位手机号',
        duration: 1000
      })
      return false;
    }

    if (!(/^[1][3,4,5,6,7,8,9][0-9]{9}$/.test(this.data.content))) {
      wx.showToast({
        title: '请输入有效的11位手机号',
        duration: 1000
      })
      return false;
    }

    getMyReward({
      phone: this.data.content,
      log_id
    })
      .then(res => {
        wx.showModal({
          title: '提示',
          showCancel: false,
          content: res
        })
        wx.setStorage({
          key: 'isFinishedDraw',
          data: true,
        })
        this.setData({
          isGetReward: false,
          isDone: true,
          isGet: true
        })
      })
      .catch(error => {
        wx.showModal({
          title: '提示',
          content: error,
          showCancel: false,
          success: function (res) {
            // wx.navigateBack();
          }
        })
      })
  },
  handleChecked: function (e) {
    let question_id = e.currentTarget.dataset.item.question_id;
    let option_id = e.currentTarget.dataset.child.option_id;
    let type = e.currentTarget.dataset.item.type;
    let option_arr = this.data.questionList.find(item => item.question_id == question_id).option_arr;
    // console.log(option_arr);
    if (type == 1 || type == 4) {
      option_arr.map(item => {
        if (option_id == item.option_id) {
          item.isChecked = 1;
        } else {
          item.isChecked = 0;
        }
        return item;
      })
    } else {
      option_arr.map(item => {
        if (option_id == item.option_id) {
          item.isChecked = !item.isChecked ? 1 : 0;
        }

        return item;
      })
    }
    // console.log(this.data.questionList);
    this.setData({
      questionList: this.data.questionList
    })
  },
  handleSubmit: function () {

    var question_arr = this.data.questionList.map(item => {
      return {
        type: item.type,
        question_id: item.question_id,
        answer: item.option_arr.map(child => {
          if (child.value) {
            return child.value;
          }
          if (child.isChecked) {
            return child.option_id
          }
        }).filter(third => third)
      }
    })

    let isTrue = question_arr.filter(item => item.type != 3).some(item => item.answer.length == 0)
    if (isTrue) {
      wx.showModal({
        title: '提示',
        showCancel: false,
        content: '有试题没有答完，请检查。。。',
      })
      return;
    }

    let payload = {
      book_id: this.data.bookId,
      questionnaire_id: this.data.questionnaireId,
      question_arr: question_arr.map(item => {
        if (item.type == 4) {
          item.answer = item.answer.map((answer, index) => {
            if (item.answer.length > 1 && item.answer.length - 1 == index) {
              return {
                content: answer
              }
            } else {
              return {
                option_id: answer
              }
            }
          })
          item.answer = [Object.assign(...item.answer)]
        }
        return item
      })
    }

    this.setData({
      answerSubmitLoading: true
    })

    submitAnswer(payload)
      .then(res => {

        this.setData({
          rewardModal: true,
          steps: [true, false, false, false],
          isLoading: false,
        })

        this.setData({
          answerSubmitLoading: false
        })
      })
      .catch(error => {
        this.setData({
          answerSubmitLoading: false
        })
        Event.initShowToast(error, this);
      })
  },
  handleGetInfo() {
    this.setData({
      getInfo: true
    })
  },
  rotateCard(e) {
    this.isFinishOnce = true;
    this.handleisAnswerAndDraw(res => {
      if (this.isFinished) {
        res = true;
      }

      if (res) {

      } else {
        this.setData({
          rotatedCard: -1,
          currentCard: e.currentTarget.dataset.item
        })
        // 抽奖
        luckDraw({
          book_id: this.data.bookId,
          questionnaire_id: this.data.questionnaireId
        })
          .then(res => {

            this.setData({
              couponUrl: res.reward_url,
              rewardCurrentImg: this.data.rewardList.find(item => item.id === res.reward_id).imgsrc,
              rewardResult: res,
              rewardId: res.reward_id
            })

            let steps = [false, false, false, false];
            let isLog = false;
            let isFare = false;
            if (res.log_id) {
              this.logId = res.log_id
              if (res.reward_id == 14 || res.reward_id == 15) {
                steps = [false, false, false, true];
              } else {
                steps = [false, true, false, false];
              }
              if (res.reward_id == 2 || res.reward_id == 3) {
                // 话费
                isFare = true;
              } else if (res.reward_id == 4) {
                // 流量
                isFare = false;
              }
              isLog = true;
            } else {
              steps = [false, false, true, false];
              isLog = false;
            }

            // console.log(steps);
            var timer1 = setTimeout(() => {
              this.setData({
                rewardResultModal: true,
                rewardName: res.reward_name,
                steps,
                isLog,
                isFare
              })
              clearTimeout(timer1);
            }, 800)

            var timer2 = setTimeout(() => {
              this.setData({
                rotatedCard: e.currentTarget.dataset.item,

                isDone: false,
                isGetReward: false
              })
              this.isFinished = true;
              clearTimeout(timer2);
            }, 1400)
          })
          .catch(error => {
            Event.initShowToast(error, this);
          })
      }
    })
  },
  // 复制到粘贴板
  handleSetClipboard() {
    if (wx.setClipboardData) {
      wx.setClipboardData({
        data: this.data.couponUrl,
        success: function (res) {
          wx.showToast({
            title: '复制成功!',
            icon: 'succes',
            duration: 1000,
            mask: true
          })
        }
      })
    }
    wx.setStorage({
      key: 'isFinishedDraw',
      data: true,
    })
  },
  handleInputPhone(e) {
    this.setData({
      phone: e.detail.value
    })
  },
  handleInputSmsCode(e) {
    this.setData({
      smsCode: e.detail.value
    })
  },
  handleSendMessage() {
    this.setData({
      isLoadingSend: true
    })
    sendSmsCode({
      phone: this.data.phone
    }).then(res => {
      wx.showToast({
        title: '验证码发送成功',
        icon: 'success',
        duration: 1000
      })
      this.setData({
        isLoadingSend: false
      })
    }, error => {
      console.log(error);
      this.setData({
        isLoadingSend: false
      })
      Event.initShowToast(error, this);
    })
  }
})