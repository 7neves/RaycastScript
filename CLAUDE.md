# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个 Raycast 脚本库，包含用于 Raycast 生产力工具的脚本命令。Raycast 是一款 macOS 上的快速启动器和生产力工具，类似于 Alfred 或 Spotlight，但更现代化且可扩展。

## 项目结构

- `format-clipboard.js` - 主脚本：智能剪切板格式化工具，支持 JSON 格式化、大小写转换、去除空格等功能
- `test-format-clipboard.js` - 测试脚本：用于测试主脚本的 JSON 格式化功能
- `script-command.template.sh` - 脚本模板：Raycast 脚本命令的模板文件
- `README.md` - 项目说明：简单的项目介绍

## 核心脚本说明

### `format-clipboard.js`
这是一个 Node.js 脚本，作为 Raycast 脚本命令运行。主要功能包括：

1. **智能 JSON 格式化**：
   - 解析剪切板中的 JSON 内容
   - 递归格式化嵌套的 JSON 字符串（如 `result`、`json`、`data` 等字段中的字符串化 JSON）
   - 支持纯 JSON 字符串的直接格式化

2. **其他格式化模式**：
   - `upper` - 转换为大写
   - `lower` - 转换为小写
   - `trim` - 去除多余空格和换行符

3. **Raycast 集成**：
   - 使用 `@raycast.schemaVersion 1` 元数据
   - 支持下拉菜单参数选择格式化模式
   - 输出模式为 `fullOutput`，显示完整格式化结果
   - 自动将结果复制回剪切板

4. **字符编码处理**：
   - 设置 `LANG` 和 `LC_ALL` 环境变量为 `en_US.UTF-8`，解决中文乱码问题
   - 使用 `pbpaste` 和 `pbcopy` 命令处理剪切板内容

### `test-format-clipboard.js`
测试脚本，包含 17 个测试用例，验证 JSON 格式化功能：
- 纯 JSON 字符串数组
- 嵌套 `result`、`json`、`data` 字段的 JSON 字符串
- 多层嵌套结构
- 混合类型数据
- 边界情况处理

## 开发命令

### 运行测试
```bash
node test-format-clipboard.js
```

### 手动测试脚本
```bash
# 测试 JSON 格式化模式
node format-clipboard.js json

# 测试其他模式
node format-clipboard.js upper
node format-clipboard.js lower
node format-clipboard.js trim
```

### 创建新的脚本命令
1. 复制模板文件：`cp script-command.template.sh your-script-name.sh`
2. 移除文件名中的 `.template.` 后缀
3. 编辑脚本内容，添加 Raycast 元数据注释
4. 参考 Raycast 脚本命令文档：https://github.com/raycast/script-commands

## Raycast 脚本开发要点

1. **元数据注释**：脚本开头必须包含 Raycast 特定的注释，定义标题、模式、图标等
2. **参数处理**：通过 `process.argv.slice(2)` 获取 Raycast 传递的参数
3. **输出模式**：
   - `fullOutput` - 显示完整输出
   - `silent` - 静默执行
   - `inline` - 内联显示结果
4. **剪切板操作**：使用 `pbpaste` 读取剪切板，`pbcopy` 写入剪切板
5. **字符编码**：必须设置 UTF-8 环境变量以避免中文乱码

## 架构特点

- **递归 JSON 解析**：`formatNestedJsonStrings` 函数递归处理嵌套的 JSON 字符串
- **智能检测**：`isValidJsonObjectOrArray` 函数检测字符串是否为有效的 JSON 对象或数组
- **错误处理**：多层 try-catch 确保脚本健壮性
- **环境兼容**：显式设置环境变量确保跨环境一致性