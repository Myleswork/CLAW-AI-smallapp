const { tools } = require('../../mock/tools');

const EMPTY_TOOL = {
  id: '',
  name: '',
  tags: [],
  short_desc: '',
  guide_content: '',
  copy_template: ''
};

const MARKDOWN_TAG_STYLE = {
  h1: 'color:#f4f8ff;font-size:40rpx;font-weight:700;margin:0 0 24rpx;',
  h2: 'color:#9dccff;font-size:32rpx;font-weight:700;margin:28rpx 0 18rpx;',
  h3: 'color:#7db8ff;font-size:28rpx;font-weight:600;margin:24rpx 0 14rpx;',
  p: 'color:#c7d7f7;line-height:1.9;margin:0 0 18rpx;',
  strong: 'color:#ffffff;font-weight:700;',
  ul: 'margin:0 0 18rpx 28rpx;padding-left:18rpx;',
  ol: 'margin:0 0 18rpx 28rpx;padding-left:18rpx;',
  li: 'color:#b8c8e6;line-height:1.9;margin-bottom:10rpx;',
  pre: 'background:#0a1020;color:#7dd3fc;border:1px solid #22304d;border-radius:16rpx;padding:24rpx;overflow:auto;white-space:pre-wrap;line-height:1.8;',
  code: 'font-family:monospace;background:#11182b;color:#7dd3fc;padding:4rpx 8rpx;border-radius:8rpx;',
  blockquote: 'margin:16rpx 0;padding:18rpx 20rpx;border-left:6rpx solid #4da3ff;background:#0d1528;color:#8fb1e8;'
};

function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function parseInlineMarkdown(text = '') {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function markdownToHtml(markdown = '') {
  const codeBlocks = [];
  const source = String(markdown || '').replace(/\r\n/g, '\n');
  const placeholderSource = source.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang = '', code = '') => {
    const blockIndex = codeBlocks.length;
    const languageClass = lang ? ` class="language-${lang}"` : '';

    codeBlocks.push(`<pre><code${languageClass}>${escapeHtml(code.trimEnd())}</code></pre>`);
    return `@@CODE_BLOCK_${blockIndex}@@`;
  });

  const lines = placeholderSource.split('\n');
  const html = [];
  let paragraph = [];
  let unorderedList = [];
  let orderedList = [];
  let quoteLines = [];

  const flushParagraph = () => {
    if (!paragraph.length) {
      return;
    }

    html.push(`<p>${paragraph.map((line) => parseInlineMarkdown(line)).join('<br/>')}</p>`);
    paragraph = [];
  };

  const flushUnorderedList = () => {
    if (!unorderedList.length) {
      return;
    }

    html.push(`<ul>${unorderedList.map((item) => `<li>${item}</li>`).join('')}</ul>`);
    unorderedList = [];
  };

  const flushOrderedList = () => {
    if (!orderedList.length) {
      return;
    }

    html.push(`<ol>${orderedList.map((item) => `<li>${item}</li>`).join('')}</ol>`);
    orderedList = [];
  };

  const flushQuote = () => {
    if (!quoteLines.length) {
      return;
    }

    html.push(`<blockquote>${quoteLines.map((line) => parseInlineMarkdown(line)).join('<br/>')}</blockquote>`);
    quoteLines = [];
  };

  const flushAllBlocks = () => {
    flushParagraph();
    flushUnorderedList();
    flushOrderedList();
    flushQuote();
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();

    if (!line) {
      flushAllBlocks();
      return;
    }

    if (/^@@CODE_BLOCK_\d+@@$/.test(line)) {
      flushAllBlocks();
      html.push(line);
      return;
    }

    if (/^###\s+/.test(line)) {
      flushAllBlocks();
      html.push(`<h3>${parseInlineMarkdown(line.replace(/^###\s+/, ''))}</h3>`);
      return;
    }

    if (/^##\s+/.test(line)) {
      flushAllBlocks();
      html.push(`<h2>${parseInlineMarkdown(line.replace(/^##\s+/, ''))}</h2>`);
      return;
    }

    if (/^#\s+/.test(line)) {
      flushAllBlocks();
      html.push(`<h1>${parseInlineMarkdown(line.replace(/^#\s+/, ''))}</h1>`);
      return;
    }

    if (/^>\s?/.test(line)) {
      flushParagraph();
      flushUnorderedList();
      flushOrderedList();
      quoteLines.push(line.replace(/^>\s?/, ''));
      return;
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      flushOrderedList();
      flushQuote();
      unorderedList.push(parseInlineMarkdown(line.replace(/^[-*]\s+/, '')));
      return;
    }

    if (/^\d+\.\s+/.test(line)) {
      flushParagraph();
      flushUnorderedList();
      flushQuote();
      orderedList.push(parseInlineMarkdown(line.replace(/^\d+\.\s+/, '')));
      return;
    }

    paragraph.push(line);
  });

  flushAllBlocks();

  return html.join('').replace(/@@CODE_BLOCK_(\d+)@@/g, (_, index) => codeBlocks[Number(index)] || '');
}

Page({
  data: {
    // 通过 loaded / found 控制页面展示状态，避免首屏空数据时直接渲染未定义字段。
    loaded: false,
    found: false,
    tool: EMPTY_TOOL,
    copyContent: '',
    renderedContent: '',
    markdownTagStyle: MARKDOWN_TAG_STYLE
  },

  onLoad(options = {}) {
    const id = (options.id || '').trim();
    const matchedTool = tools.find((item) => item.id === id) || null;
    const safeGuideContent = matchedTool && typeof matchedTool.guide_content === 'string'
      ? matchedTool.guide_content
      : '';
    const safeCopyTemplate = matchedTool && typeof matchedTool.copy_template === 'string'
      ? matchedTool.copy_template
      : '';

    // mp-html 接收的是 HTML 字符串，因此这里先把 Markdown 转成 HTML 再交给组件渲染。
    this.setData({
      loaded: true,
      found: !!matchedTool,
      tool: matchedTool || EMPTY_TOOL,
      renderedContent: markdownToHtml(safeGuideContent),
      copyContent: safeCopyTemplate
    });
  }
});
