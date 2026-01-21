
Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  data: {
    progressThumbLeftOffset: 0,
    isPlaying: false,

    duration: 0,
    currentTime: 0,
    progress: 0,

    runRewind: true,
    runFast: true,
    isHiddenListen: true
  },
  properties: {
    src: String
  },
  detached() {
    setTimeout(_ => {
      // this.audioCtx.destroy();
      this.audioCtx.destroy();
    }, 1000)
  },
  ready() {
    let that = this;
    this.isInit = true;
    // 计算
    wx.getSystemInfo({
      success: function (res) {
        that.perRpxToPx = res.windowWidth / 750;
        that.marginRpx = 100;// 容器+时间宽度
        that.progressWidth = (750 - (that.marginRpx * 2)) * that.perRpxToPx;
        that.progressMarginLeft = that.marginRpx * that.perRpxToPx;
        let progressThumbLeftOffset = -(20 * that.perRpxToPx);

        that.setData({
          progressThumbLeftOffset
        })
      }
    });

    this.audioCtx = wx.createInnerAudioContext();
    this.audioCtx.src = this.data.src;

    this.audioCtx.onError((e) => {
      // console.log('error')
      this.isInit = true;
      this.audioCtx.play();
    })

    this.audioCtx.onPlay(() => {
      this.setData({
        isPlaying: true
      })
    })

    this.audioCtx.onStop(() => {
      // console.log('stop')
      this.setData({
        isPlaying: false
      })
      this.isInit = false;
    });

    this.audioCtx.onPause(() => {
      this.setData({
        isPlaying: false
      })
    });

    this.audioCtx.onEnded(() => {
      let progressThumbLeftOffset = -(25 * that.perRpxToPx);
      this.audioCtx.seek(0);
      this.setData({
        progressThumbLeftOffset,
        isPlaying: false,
        progress: 0,
        currentTime: 0,
      })
    });

    this.audioCtx.onTimeUpdate((e) => {
      if (this.isInit) {
        this.isInit = false;
        let duration = this.audioCtx.duration;
        let currentTime = this.audioCtx.currentTime;
        this.setData({
          duration,
          currentTime,
        })
        this.audioCtx.stop();
        return;
      }
      if (!this.isDraging) {
        let duration = this.audioCtx.duration;
        let currentTime = this.audioCtx.currentTime;
        let progress = currentTime / duration * 100;
        let progressThumbLeftOffset = this.progressWidth * currentTime / duration - (25 * this.perRpxToPx)
        this.setData({
          duration,
          currentTime,
          progress,
          progressThumbLeftOffset
        })
      }
    })

    // console.log(this.data.audioid)
    this.audioCtx.play();
  },
  methods: {
    // 开始拖动
    handleTouchStart: function (e) {
      if (this.isInit) {
        return;
      }
      // console.log('start')
      // console.log(e)
      this.startX = e.changedTouches[0].pageX;
      this.isDraging = true;
    },
    handleTouchMove: function (e) {
      if (this.isInit) {
        return;
      }
      // console.log('move')
      // console.log(e)
      this.X = e.changedTouches[0].pageX;
      let left = (this.X - this.progressMarginLeft);
      let percent = (left / this.progressWidth);
      if (percent > 1) {
        percent = 1;
      }
      if (percent < 0) {
        percent = 0;
      }

      let progressThumbLeftOffset = this.progressWidth * percent - (25 * this.perRpxToPx)
      let currentTime = this.data.duration * percent;
      this.setData({
        currentTime,
        progressThumbLeftOffset
      })
    },
    handlePlayAudio() {
      if (!this.data.isPlaying) {
        this.audioCtx.play();
      } else {
        this.audioCtx.pause();
      }
      this.setData({
        isPlaying: !this.data.isPlaying
      })
    },
    // 控制进度条
    handleTouchEnd: function (e) {
      if (this.isInit) {
        return;
      }
      // console.log('end')
      // console.log(e)
      this.endX = e.changedTouches[0].pageX;
      if (Math.abs(this.endX - this.startX) < 10) {
        if (this.data.isPlaying) {
          this.audioCtx.pause();
        } else {
          this.audioCtx.play();
        }
      } else {
        let left = (this.endX - this.progressMarginLeft);
        let percent = (left / this.progressWidth);
        if (percent > 1) {
          percent = 1;
        }
        if (percent < 0) {
          percent = 0;
        }
        this.audioCtx.seek(this.data.duration * percent);
      }
      this.isDraging = false;
    },
    handleControlSpeed: function (e) {
      if (this.data.isHiddenListen) {
        this.audioCtx.pause();
        if (e.currentTarget.dataset.type == '-1') {
          // 后退
          this.audioCtx.seek(parseInt(this.data.currentTime) - 15)
          this.setData({
            runRewind: false,
            isPlaying: false
          })
          setTimeout(() => {
            this.setData({
              runRewind: true,
              isPlaying: true
            })
          }, 300)
        } else {
          // 快进
          this.audioCtx.seek(parseInt(this.data.currentTime) + 15)
          this.setData({
            runFast: false,
            isPlaying: false
          })
          setTimeout(() => {
            this.setData({
              runFast: true,
              isPlaying: true
            })
          }, 300)
        }
      }
      this.audioCtx.play();
    }
  }
})
