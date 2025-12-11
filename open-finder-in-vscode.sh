#!/bin/bash

# Required parameters:
# @raycast.schemaVersion 1
# @raycast.title VSCode打开当前文件夹
# @raycast.mode silent

# Optional parameters:
# @raycast.icon 📂
# @raycast.packageName Developer Utils

# Documentation:
# @raycast.description VSCode打开当前文件夹
# @raycast.author SevenXu
# @raycast.authorURL https://raycast.com/SevenXu

# 获取 Finder 当前路径
DIR=$(osascript -e 'tell application "Finder" to if (count of windows) > 0 then POSIX path of (target of front window as string)')

if [ -z "$DIR" ]; then
  echo "No Finder window detected."
  exit 1
fi

open -a "Visual Studio Code" "$DIR"
