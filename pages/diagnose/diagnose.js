const { DIAGNOSE_SAMPLES } = require('../../mock/diagnose-rules');
const { diagnoseText } = require('../../utils/diagnose');

const STATUS_TEXT = {
  fail: '失败',
  warning: '警告',
  pass: '通过',
  unknown: '未知'
};

function buildAdviceText(results = [], summary = '') {
  if (!results.length) {
    return summary;
  }

  return results.map((item) => {
    const commandBlock = (item.commands || []).length
      ? `建议命令：\n${item.commands.join('\n')}`
      : '建议命令：无';

    return [
      item.title,
      `结论：${item.summary}`,
      `建议：${item.suggestion}`,
      commandBlock
    ].join('\n');
  }).join('\n\n');
}

function decorateResults(results = [], expandedResultIds = []) {
  return results.map((item) => ({
    ...item,
    expanded: expandedResultIds.includes(item.id),
    statusText: STATUS_TEXT[item.status] || STATUS_TEXT.unknown
  }));
}

Page({
  data: {
    inputValue: '',
    isAnalyzing: false,
    hasResult: false,
    summary: '',
    counts: {
      pass: 0,
      warning: 0,
      fail: 0,
      unknown: 0
    },
    results: [],
    sampleVisible: false,
    expandedResultIds: [],
    copiedAdvice: '',
    samples: DIAGNOSE_SAMPLES
  },

  handleInput(event) {
    this.setData({
      inputValue: event.detail.value || ''
    });
  },

  toggleSample() {
    this.setData({
      sampleVisible: !this.data.sampleVisible
    });
  },

  fillSample(event) {
    const { value = '' } = event.currentTarget.dataset;

    this.setData({
      inputValue: value,
      sampleVisible: false
    });
  },

  handleSubmit() {
    const inputValue = (this.data.inputValue || '').trim();

    if (!inputValue) {
      wx.showToast({
        title: '请先粘贴日志内容',
        icon: 'none'
      });
      return;
    }

    this.setData({
      inputValue,
      isAnalyzing: true,
      hasResult: false,
      sampleVisible: false
    });

    setTimeout(() => {
      const diagnosis = diagnoseText(inputValue);
      const expandedResultIds = [];

      this.setData({
        isAnalyzing: false,
        hasResult: true,
        summary: diagnosis.summary,
        counts: diagnosis.counts,
        results: decorateResults(diagnosis.results, expandedResultIds),
        expandedResultIds,
        copiedAdvice: buildAdviceText(diagnosis.results, diagnosis.summary)
      });
    }, 250);
  },

  toggleResultDetail(event) {
    const { id = '' } = event.currentTarget.dataset;

    if (!id) {
      return;
    }

    const expandedResultIds = this.data.expandedResultIds.includes(id)
      ? this.data.expandedResultIds.filter((item) => item !== id)
      : this.data.expandedResultIds.concat(id);

    this.setData({
      expandedResultIds,
      results: decorateResults(this.data.results, expandedResultIds)
    });
  },

  resetDiagnosis() {
    this.setData({
      isAnalyzing: false,
      hasResult: false,
      summary: '',
      counts: {
        pass: 0,
        warning: 0,
        fail: 0,
        unknown: 0
      },
      results: [],
      expandedResultIds: [],
      copiedAdvice: ''
    });
  }
});

