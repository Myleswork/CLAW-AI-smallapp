Component({
  properties: {
    // 要复制的文本内容，由父页面传入完整配置脚本或教程。
    content: {
      type: String,
      value: ''
    },
    // 按钮文案可复用配置，便于不同场景复用该组件。
    text: {
      type: String,
      value: '一键复制'
    },
    // 成功提示文案支持由父页面定制，满足不同复制场景的反馈需求。
    successText: {
      type: String,
      value: '复制成功'
    }
  },
  methods: {
    handleCopy() {
      // 先兜底处理空内容，避免未加载完成时出现 undefined 相关异常。
      const content = (this.properties.content || '').trim();

      if (!content) {
        wx.showToast({
          title: '暂无可复制内容',
          icon: 'none'
        });
        return;
      }

      // 调用微信剪贴板 API 复制内容，并在成功后提示用户。
      wx.setClipboardData({
        data: content,
        success: () => {
          wx.showToast({
            title: this.properties.successText,
            icon: 'none'
          });
        }
      });
    }
  }
});
