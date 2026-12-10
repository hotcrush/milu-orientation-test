/**
 * 收费模式与收款配置中心
 * 上线前只需修改此文件（或在 public/ 放入你的微信/支付宝收款码图片），无需改任何业务代码。
 */
export const PRICING_CONFIG = {
  /** 是否开启全站收费模式（设为 false 可一键切回全免费） */
  enabled: true,

  singlePrice: '¥9.9',
  proPrice: '¥19.9',
  proOriginalPrice: '¥49.5',
  proPlusPrice: '¥39.9',
  proPlusOriginalPrice: '¥89.0',

  /**
   * 自定义收款码图片路径（将你的微信/支付宝收款码分别放进 public/pay-wechat.png 和 public/pay-alipay.png 后改为 true）
   */
  hasCustomWechatQr: false,
  wechatQrPath: '/pay-wechat.png',

  hasCustomAlipayQr: false,
  alipayQrPath: '/pay-alipay.png',

  /**
   * 外链自动发卡店铺（面包多 / 爱发电 / 小红书店铺 / 个人发卡网）
   * 填入你的真实商品链接后，付费弹窗会自动显示「前往自动发卡平台购买」按钮
   */
  autoShopUrl: '',
  autoShopLabel: '前往自动发卡店铺购买卡密',

  /** 付款后联系客服/博主领取激活码的引导文案 */
  contactGuide: '付款备注你的昵称或截图，联系站长 / 店铺客服获取 12 位激活码，输入下方立即解锁。',
} as const;
