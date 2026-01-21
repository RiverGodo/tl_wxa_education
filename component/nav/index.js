Component({
  options: {
    multipleSlots: true // 在组件定义时的选项中启用多slot支持
  },
  properties: {
    navs: {
      type: Array
    },
    subjects: {
      type: Array
    },
    versions: {
      type: Array
    },
    grades: {
      type: Array
    }
  },
  data: {
    navItem: '全部',
    isShow: "",
    isSetData: false
  },
  methods: {
    handleShowRightWindow() {
      this.setData({
        isShow: 'show'
      })
    },
    close() {
      // console.log('close');
      this.setData({
        isShow: ''
      })
    },
    // 选择学科
    hanldeSelectSubject(e) {
      var subjects = this.data.subjects;
      var currentSubject = subjects.find(item => item.name == e.currentTarget.dataset.item.name);

      if(currentSubject.isSelect){
        currentSubject.isSelect = false;
      } else {
        subjects.map(item => { item.isSelect = false });
        currentSubject.isSelect = true;
      }
      this.setData({
        subjects
      })
    },
    // 选择版本
    hanldeSelectVersion(e) {
      var versions = this.data.versions;
      var currentVersion = versions.find(item => item.version_years == e.currentTarget.dataset.item.version_years);
      
      if(currentVersion.isSelect){
        currentVersion.isSelect = false;
      } else {
        versions.map(item => { item.isSelect = false });
        currentVersion.isSelect = true;
      }
      this.setData({
        versions
      })
    },
    // 选择年级
    hanldeSelectGrade(e) {
      var grades = this.data.grades;
      var currentGrade = grades.find(item => item.name == e.currentTarget.dataset.item.name);

      if(currentGrade.isSelect){
        currentGrade.isSelect = false;
      } else {
        grades.map(item => { item.isSelect = false });
        currentGrade.isSelect = true;
      }

      this.setData({
        grades
      })
    },
    handleSetActive(e) {
      this.setData({
        navItem: e.currentTarget.dataset.item.name
      })
      this.triggerEvent('selectcategory', e.currentTarget.dataset.item)
    },
    handleDone() {
      var res = {}

      if (this.data.grades.filter(item => item.isSelect).map(item1 => item1.grade_id).length > 0) {
        res.grade_id = this.data.grades.filter(item => item.isSelect).map(item1 => item1.grade_id)
      }

      if (this.data.subjects.filter(item => item.isSelect).map(item1 => item1.subject_id).length > 0) {
        res.subject_id = this.data.subjects.filter(item => item.isSelect).map(item1 => item1.subject_id)
      }

      if (this.data.versions.filter(item => item.isSelect).map(item1 => item1.version_years).length > 0) {
        res.version_years = this.data.versions.filter(item => item.isSelect).map(item1 => item1.version_years)
      }

      if (sameArray(this.oldGrades, res.grade_id) &&
        sameArray(this.oldVersions, res.version_years) &&
        sameArray(this.oldSubjects, res.subject_id)
      ) {
      } else {
        this.triggerEvent('confirm', res)
      }

      this.oldVersions = res.version_years;
      this.oldGrades = res.grade_id;
      this.oldSubjects = res.subject_id;
      this.close();
    },
    handleReset() {
      this.setData({
        subjects: this.data.subjects.map(item => {
          item.isSelect = false
          return item;
        }),
        versions: this.data.versions.map(item => {
          item.isSelect = false
          return item;
        })
      })
    }
  }
})

// 判断俩数组是否相同
function sameArray(a = [], b = []) {
  var max, min;
  if (a.length >= b.length) {
    max = a;
    min = b;
  } else {
    max = b;
    min = a;
  }
  var aj = a.join();
  // 相同返回true 不相同返回false
  return max.find(item => min.indexOf(item) < 0 ) ? false : true
}