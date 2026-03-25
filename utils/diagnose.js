/*
Manual verification cases:
1. node is not recognized -> Node.js 环境 fail
2. npm ERR! code ECONNRESET -> 网络 / 代理 warning or fail
3. unauthorized / invalid api key -> 账号 / API Key fail
4. random text -> no matches fallback
*/

const { DIAGNOSE_RULES } = require('../mock/diagnose-rules');

function normalizeInput(text = '') {
  return String(text || '').replace(/\r\n/g, '\n').trim();
}

function extractMatchedText(source = '', pattern) {
  if (!(pattern instanceof RegExp)) {
    return '';
  }

  const match = source.match(pattern);
  return match ? match[0] : '';
}

function getSeverityWeight(status = 'unknown') {
  const weights = {
    fail: 3,
    warning: 2,
    pass: 1,
    unknown: 0
  };

  return weights[status] || 0;
}

function pickPreferredResult(currentResult, nextResult) {
  if (!currentResult) {
    return nextResult;
  }

  const currentWeight = getSeverityWeight(currentResult.status);
  const nextWeight = getSeverityWeight(nextResult.status);

  if (nextWeight !== currentWeight) {
    return nextWeight > currentWeight ? nextResult : currentResult;
  }

  return (nextResult.priority || 0) > (currentResult.priority || 0) ? nextResult : currentResult;
}

function buildSummary(results = []) {
  const failResults = results.filter((item) => item.status === 'fail');
  const warningResults = results.filter((item) => item.status === 'warning');

  if (failResults.length) {
    const topTitles = failResults.slice(0, 2).map((item) => item.title).join('、');
    return `发现 ${failResults.length} 个明确问题，建议优先处理 ${topTitles}。`;
  }

  if (warningResults.length) {
    return `发现 ${warningResults.length} 个需要关注的风险项，建议先检查网络、代理或依赖安装链路。`;
  }

  return '暂未识别出明确环境问题，请补充更完整的报错或版本输出。';
}

function createCounts(results = []) {
  return results.reduce((counts, item) => {
    counts[item.status] = (counts[item.status] || 0) + 1;
    return counts;
  }, {
    pass: 0,
    warning: 0,
    fail: 0,
    unknown: 0
  });
}

function diagnoseText(text = '') {
  const normalizedText = normalizeInput(text);

  if (!normalizedText) {
    return {
      input: '',
      isEmpty: true,
      summary: '请先粘贴终端输出或报错日志，再开始诊断。',
      counts: {
        pass: 0,
        warning: 0,
        fail: 0,
        unknown: 0
      },
      results: []
    };
  }

  const resultMap = {};

  DIAGNOSE_RULES.forEach((rule) => {
    const matchedPattern = (rule.patterns || []).find((pattern) => pattern.test(normalizedText));

    if (!matchedPattern) {
      return;
    }

    const nextResult = {
      id: rule.id,
      title: rule.title,
      category: rule.category,
      status: rule.status,
      summary: rule.summary,
      reason: rule.reason,
      suggestion: rule.suggestion,
      commands: rule.commands || [],
      matchedText: extractMatchedText(normalizedText, matchedPattern),
      priority: rule.priority || 0
    };

    resultMap[rule.category] = pickPreferredResult(resultMap[rule.category], nextResult);
  });

  const results = Object.values(resultMap).sort((left, right) => {
    const weightDiff = getSeverityWeight(right.status) - getSeverityWeight(left.status);

    if (weightDiff !== 0) {
      return weightDiff;
    }

    return (right.priority || 0) - (left.priority || 0);
  });

  return {
    input: normalizedText,
    isEmpty: false,
    summary: buildSummary(results),
    counts: createCounts(results),
    results
  };
}

module.exports = {
  normalizeInput,
  extractMatchedText,
  getSeverityWeight,
  diagnoseText
};
