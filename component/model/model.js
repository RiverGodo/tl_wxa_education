
Component({
  data: {
    
  },
  properties: {
    isShow:{
      type: Boolean,
      value: false,
    },
    isShowClose:{
      type: Boolean,
      value: true,
    },
  },
  methods:{
    closeModel(){
      this.triggerEvent('closeModel')
    }
  }
});