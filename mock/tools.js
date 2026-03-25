const tools = [
  {
    id: 'qclaw',
    name: 'QClaw',
    tags: ['终端增强', 'AI 编程', '配置模板'],
    short_desc: '聚焦命令行工作流的 AI 助手，适合需要快速串联脚本与代码修改的开发者。',
    guide_content: `# QClaw 配置指南

## 1. 工具定位
QClaw 是一个强调 **命令行驱动工作流** 的 AI 编程助手，适合需要在终端中快速完成分析、改写、执行脚本的开发者。

### 推荐使用场景
- 快速理解本地项目结构
- 生成初始化脚本与自动化命令
- 辅助排查构建与运行异常

## 2. 初始化步骤
- 确保本机已安装 **Node.js** 与常见包管理器
- 在目标项目目录中执行初始化命令
- 首次启动后，补充模型与代理配置

## 3. 代理配置示例
以下脚本用于配置本地代理端口与默认适配器：

\`\`\`bash
# QClaw 代理配置脚本
export PROXY_PORT=7890
export QCLAW_ADAPTER=claude
qclaw config set proxy.port $PROXY_PORT
qclaw config set model.adapter $QCLAW_ADAPTER
qclaw doctor
\`\`\`

## 4. 最佳实践
- 使用 **明确的任务描述** 替代模糊提问
- 在大型项目中先让它输出最小可行方案
- 将常用命令整理为团队模板，降低重复沟通成本

## 5. 推荐提示词模板
- 帮我扫描当前目录并给出最小可行改造方案
- 请只修改必要文件，并解释跨文件依赖关系
- 输出变更前后对比，优先保持现有结构稳定
`,
    copy_template: `{
  "adapter": "claude",
  "proxy": {
    "host": "127.0.0.1",
    "port": 7890
  },
  "workspace": "./",
  "mode": "terminal"
}`
  },
  {
    id: 'workbuddy',
    name: 'WorkBuddy',
    tags: ['团队协作', '知识库', 'AI 办公'],
    short_desc: '偏团队协作与工作流整合，适合沉淀 SOP、知识库和日常自动化处理。',
    guide_content: `# WorkBuddy 配置指南

## 1. 核心价值
WorkBuddy 更适合团队内部的 **知识协作** 与 **流程标准化**，能够把文档、任务流与 AI 助手结合起来。

### 典型用途
- 建立部门级 SOP 模板
- 统一项目交接文档规范
- 让 AI 根据上下文生成执行步骤

## 2. 接入前准备
- 确认团队工作区名称
- 设定默认模型与同步策略
- 为知识库内容设计分层目录

## 3. 工作区配置示例
\`\`\`json
{
  "workspace": "engineering",
  "sync": true,
  "defaultModel": "claude-sonnet-4-6",
  "knowledgeBase": {
    "enabled": true,
    "visibility": "team"
  }
}
\`\`\`

## 4. 配置建议
- 优先梳理 **固定模板**，例如日报、交接、复盘
- 再补充角色权限，确保团队成员访问范围清晰
- 最后接入通知与审批，形成完整闭环

## 5. 上线检查清单
- 是否完成团队空间命名
- 是否绑定默认模型
- 是否设置同步与权限策略
- 是否验证模板在实际任务流中可复用
`,
    copy_template: `{
  "workspace": "engineering",
  "sync": true,
  "defaultModel": "claude-sonnet-4-6",
  "knowledgeBase": {
    "enabled": true,
    "visibility": "team"
  }
}`
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    tags: ['IDE 联动', '代码生成', '上下文补全'],
    short_desc: '更偏编辑器内联协作体验，适合在 IDE 中连续完成阅读、改写与补全。',
    guide_content: `# Windsurf 配置指南

## 1. 产品特点
Windsurf 更强调 **IDE 内联协作体验**，适合需要在编辑器中连续完成阅读、补全、改写和测试的开发流程。

### 适合的开发方式
- 在单一工作区中持续迭代功能
- 通过上下文补全提升编码效率
- 将编辑器行为与 AI 协作深度结合

## 2. 建议的初始化顺序
- 打开完整工作区，确保索引建立完成
- 打开自动上下文能力，提升补全质量
- 统一主题与提示策略，减少视觉割裂

## 3. 编辑器配置示例
\`\`\`yaml
editor:
  theme: dark
  inlineSuggest: true
  autoContext: true
  codeLens: false
assistant:
  provider: claude
  maxContextFiles: 12
\`\`\`

## 4. 使用建议
- 保持项目目录结构清晰，便于 AI 获取上下文
- 优先在 **局部文件范围** 内请求改动，减少误改概率
- 对关键逻辑配合测试验证，避免只依赖补全结果

## 5. 常见工作流
- 读取代码结构
- 生成修改建议
- 应用改动并检查差异
- 运行测试并继续迭代
`,
    copy_template: `editor:
  theme: dark
  inlineSuggest: true
  autoContext: true
assistant:
  provider: claude
  maxContextFiles: 12`
  }
];

module.exports = {
  tools
};
