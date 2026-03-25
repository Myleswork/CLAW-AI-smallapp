const DIAGNOSE_RULES = [
  {
    id: 'node-missing',
    title: 'Node.js 环境',
    category: 'node',
    status: 'fail',
    priority: 90,
    patterns: [/node is not recognized/i, /node: command not found/i, /找不到.*node/i],
    summary: '未检测到可用的 Node.js 命令。',
    reason: '日志显示当前环境无法识别 node，通常说明 Node.js 未安装，或环境变量未生效。',
    suggestion: '先确认 Node.js 已安装，再重新打开终端检查版本号。',
    commands: ['node -v']
  },
  {
    id: 'package-manager-network',
    title: '包管理器网络',
    category: 'package-manager',
    status: 'warning',
    priority: 74,
    patterns: [/npm ERR! code ECONNRESET/i, /pnpm.*ECONNRESET/i, /network timeout/i],
    summary: '包管理器请求失败，可能受网络或代理配置影响。',
    reason: '日志中出现连接重置或超时，说明依赖下载阶段未稳定连通目标源。',
    suggestion: '先确认当前网络可访问 npm 源，再检查是否存在错误代理配置。',
    commands: ['npm config get registry', 'npm config delete proxy', 'npm config delete https-proxy']
  },
  {
    id: 'git-missing',
    title: 'Git 环境',
    category: 'git',
    status: 'fail',
    priority: 82,
    patterns: [/git is not recognized/i, /git: command not found/i, /找不到.*git/i],
    summary: '当前环境无法识别 Git 命令。',
    reason: '日志说明 git 命令不可用，通常是 Git 未安装或 PATH 未配置。',
    suggestion: '安装 Git 后重新打开终端，并先确认 git --version 可以正常输出。',
    commands: ['git --version']
  },
  {
    id: 'network-timeout',
    title: '网络 / 代理',
    category: 'network',
    status: 'warning',
    priority: 84,
    patterns: [/ETIMEDOUT/i, /ECONNRESET/i, /timeout/i, /network error/i],
    summary: '当前日志显示网络连接不稳定或代理配置异常。',
    reason: '安装或登录过程中的超时、连接重置通常与代理、DNS 或网络连通性有关。',
    suggestion: '优先关闭错误代理，切换稳定网络后再重试目标命令。',
    commands: ['npm config delete proxy', 'npm config delete https-proxy']
  },
  {
    id: 'cli-missing',
    title: 'CLI 安装状态',
    category: 'cli',
    status: 'fail',
    priority: 88,
    patterns: [
      /qclaw(?:\s|$).*(?:command not found|is not recognized)/i,
      /claude(?:\s|$).*(?:command not found|is not recognized)/i,
      /windsurf(?:\s|$).*(?:command not found|is not recognized)/i,
      /找不到.*(?:qclaw|claude|windsurf)/i
    ],
    summary: '未识别到可用的 CLI 命令。',
    reason: '日志表明当前命令无法执行，通常说明 CLI 尚未安装，或安装后未加入环境变量。',
    suggestion: '先确认 CLI 已正确安装，再执行版本命令验证是否可用。',
    commands: ['qclaw --version']
  },
  {
    id: 'auth-invalid-key',
    title: '账号 / API Key',
    category: 'auth',
    status: 'fail',
    priority: 86,
    patterns: [/unauthorized/i, /invalid api key/i, /token.*expired/i, /认证失败/i],
    summary: '当前凭证无效，导致认证失败。',
    reason: '日志中出现 unauthorized 或 key 无效信息，说明账号登录态或 API Key 配置有误。',
    suggestion: '重新登录对应工具，或在配置文件中更新正确的 API Key 后再重试。',
    commands: ['qclaw login']
  }
];

const DIAGNOSE_SAMPLES = [
  'node -v\nnpm -v\nqclaw doctor',
  'node is not recognized as an internal or external command',
  'npm ERR! code ECONNRESET',
  'Error: connect ETIMEDOUT registry.npmjs.org',
  'unauthorized: invalid api key'
];

module.exports = {
  DIAGNOSE_RULES,
  DIAGNOSE_SAMPLES
};
