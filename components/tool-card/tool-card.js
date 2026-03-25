Component({
  properties: {
    // 接收父页面传入的工具对象，用于卡片展示与点击跳转。
    tool: {
      type: Object,
      value: {}
    }
  },
  methods: {
    handleTap() {
      const { id = '' } = this.properties.tool || {};

      // 仅在存在有效 id 时才抛出事件，避免空数据状态下触发异常跳转。
      if (!id) {
        return;
      }

      // 将当前卡片对应的工具 id 抛给父页面，便于做页面跳转。
      this.triggerEvent('cardtap', {
        id
      });
    }
  }
});
