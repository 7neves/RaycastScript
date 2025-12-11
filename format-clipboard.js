#!/usr/bin/env node

// Required parameters:
// @raycast.schemaVersion 1
// @raycast.title 智能剪切板格式化工具
// @raycast.mode fullOutput
// @raycast.packageName JSON Tools

// Optional parameters:
// @raycast.icon 📋
// 关键修改: 使用 dropdown 参数类型，提供选项和默认值
// @raycast.argument1 { "type": "dropdown", "placeholder": "选择格式化模式", "optional": false, "data": [{"title": "JSON 格式化", "value": "json"}, {"title": "转大写", "value": "upper"}, {"title": "转小写", "value": "lower"}, {"title": "去除多余空格/换行", "value": "trim"}] }

const { execSync, spawnSync } = require('child_process');

// 关键：设置环境变量，强制使用 UTF-8，解决中文乱码
const ENV_OPTS = {
  ...process.env,
  LANG: 'en_US.UTF-8',
  LC_ALL: 'en_US.UTF-8'
};

/**
 * 获取剪切板内容 (解决乱码)
 */
function getClipboard() {
  try {
    return execSync('pbpaste', { encoding: 'utf8', env: ENV_OPTS });
  } catch (e) {
    return '';
  }
}

/**
 * 将内容写回剪切板 (解决乱码)
 */
function copyToClipboard(text) {
  spawnSync('pbcopy', {
    input: text,
    encoding: 'utf8',
    env: ENV_OPTS
  });
}

/**
 * 核心格式化逻辑：将纯 JSON 字符串美化
 */
function formatJsonString(jsonString) {
  if (!jsonString) {
    throw new Error("内容为空，无法格式化。");
  }
  // 1. 解析字符串为 JS 对象
  const obj = JSON.parse(jsonString);
  // 2. 重新序列化为美观的 JSON 字符串（2个空格缩进）
  return JSON.stringify(obj, null, 2);
}

/**
 * 检查字符串是否是有效的 JSON 对象或数组
 * 排除简单的 JSON 值（数字、字符串、布尔值、null）
 */
function isValidJsonObjectOrArray(str) {
  if (typeof str !== 'string') return false;

  // 快速检查：必须以 { 或 [ 开头
  const trimmed = str.trim();
  if (!(trimmed.startsWith('{') || trimmed.startsWith('['))) {
    return false;
  }

  try {
    const parsed = JSON.parse(str);
    // 只接受对象或数组，排除简单值
    return typeof parsed === 'object' && parsed !== null;
  } catch (e) {
    return false;
  }
}

/**
 * 递归格式化对象中的 JSON 字符串
 * 将字符串类型的 JSON 值解析并格式化为对象/数组
 */
function formatNestedJsonStrings(obj, depth = 0, maxDepth = 5) {
  if (depth > maxDepth) return obj;

  // 如果是字符串且是有效的 JSON 对象或数组，解析并格式化它
  if (typeof obj === 'string' && isValidJsonObjectOrArray(obj)) {
    try {
      const parsed = JSON.parse(obj);
      // 递归格式化解析后的对象（可能包含更多嵌套的 JSON 字符串）
      return formatNestedJsonStrings(parsed, depth + 1, maxDepth);
    } catch (e) {
      return obj; // 保持原样
    }
  }

  // 如果是数组，递归处理每个元素
  if (Array.isArray(obj)) {
    return obj.map(item => formatNestedJsonStrings(item, depth + 1, maxDepth));
  }

  // 如果是对象，递归处理所有属性
  if (obj && typeof obj === 'object') {
    const result = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        result[key] = formatNestedJsonStrings(obj[key], depth + 1, maxDepth);
      }
    }
    return result;
  }

  // 其他类型（数字、布尔值、null等）保持不变
  return obj;
}

/**
 * 主逻辑
 */
(function main() {
  // 1. 获取模式参数（来自下拉菜单）
  const args = process.argv.slice(2);
  const formatMode = args[0] || 'json'; // Raycast 会把选中项的值作为第一个参数传入

  // 2. 读取剪切板内容
  const content = getClipboard();

  if (!content) {
    console.log("⚠️ 剪切板为空");
    return;
  }

  let result = content;

  try {
    switch (formatMode) {
      case 'json':
        // --- 智能 JSON 处理逻辑 ---
        try {
          // 首先尝试解析剪切板内容
          const parsedObj = JSON.parse(content);

          // 递归格式化嵌套的 JSON 字符串
          const formattedObj = formatNestedJsonStrings(parsedObj);

          // 将格式化后的对象转换为美观的 JSON 字符串
          result = JSON.stringify(formattedObj, null, 2);
          console.log("💡 成功格式化 JSON（包含嵌套的 JSON 字符串）");
        } catch (parseError) {
          // 如果解析失败，可能是无效的 JSON 或已经是纯 JSON 字符串
          try {
            // 尝试直接格式化（可能是纯 JSON 字符串）
            result = formatJsonString(content);
            console.log("💡 剪切板内容为纯 JSON 字符串，直接格式化。");
          } catch (formatError) {
            console.error(`❌ 无法解析 JSON: ${formatError.message}`);
            console.log("📋 原始内容:");
            console.log(content);
            return;
          }
        }
        break;

      case 'upper':
        result = content.toUpperCase();
        break;

      case 'lower':
        result = content.toLowerCase();
        break;

      case 'trim':
        // 去除首尾空白，并将多个连续的空白（包括换行符）替换为单个空格
        result = content.replace(/\s+/g, ' ').trim();
        break;

      default:
        console.log(`⚠️ 未知的格式化模式: ${formatMode}`);
        return;
    }
  } catch (err) {
    console.error(`❌ 处理出错: ${err.message}`);
    return;
  }

  // 3. 输出结果给 Raycast 显示
  console.log("--- 格式化结果 ---");
  console.log(result);

  // 4. 将结果写回剪切板
  copyToClipboard(result);
  console.log(`\n✅ 已使用 [${formatMode}] 模式格式化并复制到剪切板`);

})();