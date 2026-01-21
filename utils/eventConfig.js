const app = getApp()
let timer = null;

export function freeze(callback){
  if (app.globalData.clickOnly) {
    app.globalData.clickOnly = false;
  } else {
    return false;
  }
  if (typeof callback == 'function'){
    callback && callback();
  }
}

export function release(){
  clearTimeout(timer);
  timer = setTimeout(function () {
    app.globalData.clickOnly = true
  }, 1000)
}

export function initShowToast(content, that){
  that.setData({
    errorConfig: {
      isShowErrorToast: true,
      content
    }
  })
  setTimeout(_ => {
    that.setData({
      errorConfig: {
        isShowErrorToast: false,
        content: ''
      }
    })
  }, 2500)
}
export function buttonClicked (that) {
  that.setData({
    buttonClicked: true
  })
  setTimeout(function () {
    that.setData({
      buttonClicked: false
    })
  }, 500)
}