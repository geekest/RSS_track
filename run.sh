#!/bin/zsh
# RSS Track 每日日报生成脚本
# 由 LaunchAgent 在每天早 8 点自动调用

export PATH="/Users/WANGHONGWEI/.nvm/versions/node/v24.14.0/bin:$PATH"

cd /Users/WANGHONGWEI/Claude/RSS_track

echo "========================================" >> rss-track.log
echo "▶ $(date '+%Y-%m-%d %H:%M:%S') 开始生成日报" >> rss-track.log

npx tsx src/index.ts --generate >> rss-track.log 2>&1

echo "✓ $(date '+%Y-%m-%d %H:%M:%S') 完成" >> rss-track.log
