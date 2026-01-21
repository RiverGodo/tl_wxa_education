## 项目简介

**图书教育小程序**（微信小程序 / Miniprogram）。包含图书浏览、课程学习、购买/订单、兑换码、收藏、个人中心、音频播放（后台播放）等功能模块。

## 技术栈

- **平台**：微信小程序（`miniprogram`）
- **网络请求**：`wx.request`（封装于 `utils/api.js`）
- **登录**：`wx.login` + `wx.getUserInfo`，服务端换取 token（见 `app.js` / `utils/user_info.js`）
- **资源上传**：阿里 OSS（签名接口 + `wx.uploadFile`，见 `utils/base.js`）

## 开发环境

- **微信开发者工具**：建议使用较新稳定版
- **基础库版本**：当前项目配置为 `2.0.2`（见 `project.config.json` 的 `libVersion`）

## 快速开始（本地运行）

1. 安装并打开 **微信开发者工具**
2. 选择「导入项目」
   - **项目目录**：本仓库根目录（包含 `app.js` / `app.json`）
   - **AppID**：优先使用项目自带的（见 `project.config.json` 的 `appid`），或使用你自己的测试 AppID
3. 导入后点击「编译」即可运行

> 说明：本项目没有 `npm` 依赖构建流程，主要依赖微信开发者工具编译运行。

## 运行入口与页面

- **全局入口**：`app.js`
  - 启动时会做 **强制更新检查**（`wx.getUpdateManager()`）
  - 初始化拉取基础数据：版本/城市/年级/学科等（`getBaseData()`）
- **页面注册**：`app.json` 的 `pages`
- **TabBar**：`app.json` 的 `tabBar`
  - 图书：`pages/index/index`
  - 学习：`pages/myClass/myClass`
  - 我的：`pages/mine/index`

## 后端接口与环境切换

接口域名目前写死在两处（如需切换测试/预发/生产环境，建议统一到一处再引用）：

- **业务接口域名**：
  - `utils/base.js`：`HOST = "https://api..com/"`
  - `utils/api.js`：`const server = "https://api..com/"`
- **OSS 文件域名**：
  - `utils/base.js`：`OSS_HOST_IMAGE = "https://sfile..com/"`

你可以将上述域名改成自己的环境地址；如果你希望更规范的做法，可以把它们抽到一个 `utils/config.js`（或 `config/env.js`）统一管理。

## 登录与鉴权

- **token 存储**：`wx.setStorageSync('token', token)`（见 `utils/base.js`）
- **请求自动带 token**：`utils/api.js` 中会在 `payload` 未传 token 时自动注入（`base.getToken()`）
- **鉴权失效处理**：当 `res_code <= -900` 会弹窗并清空缓存，重启到 `/pages/home/home`

## 目录结构（节选）

- `pages/`：页面（图书、学习、我的、订单、兑换等）
- `component/`：复用组件（如 `audioControl`、`bookItem`、`couponItem` 等）
- `utils/`：接口与工具封装（`api.js`、`base.js`、各业务模块请求封装）
- `icons/`：TabBar 与业务图标
- `common/`：wxs 等公共资源

## 常见问题（FAQ）

- **无法请求接口 / 提示域名不合法**
  - 检查微信开发者工具「详情」里是否勾选了 **不校验合法域名**（本项目 `project.config.json` 里 `urlCheck: false`，但仍以开发者工具设置为准）
  - 确认后端域名已在小程序后台配置了 request 合法域名（生产/真机必须配置）
- **真机登录失败 / 授权页跳转**
  - 若用户拒绝授权，会跳到 `pages/needAuth/index`（见 `app.js`）
- **播放音频需要后台播放**
  - `app.json` 已声明：`requiredBackgroundModes: ["audio"]`

## 贡献与维护建议

- **接口域名统一管理**：避免 `HOST`/`server` 两处写死导致环境切换遗漏
- **错误兜底一致化**：目前 `utils/api.js` 对非 200/网络失败会跳转 `loadError`，建议补充统一的错误码映射与重试策略

## 👥 作者

- **wsq** - 924384288@qq.com （需要后端代码请联系我）

## ☕ 支持作者

如果这个项目对你有帮助，请作者喝杯奶茶吧！

![打赏二维码](https://raw.githubusercontent.com/RiverGodo/gallery/main/pay.png)

