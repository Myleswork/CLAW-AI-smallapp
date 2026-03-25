const { tools } = require('../../mock/tools');

Page({
  data: {
    // 首页初始化本地 mock 数据，用于渲染工具列表。
    tools: []
  },

  onLoad() {
    this.setData({
      tools
    });
  },

  goToDiagnose() {
    wx.navigateTo({
      url: '/pages/diagnose/diagnose'
    });
  },

  goToDetail(event) {
    const { id } = event.detail;

    // 点击卡片后携带工具 id 跳转详情页，详情页据此筛选数据。
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    });
  }
});
