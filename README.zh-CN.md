<h1 align="center">加州旅行行程手册</h1>
<p align="center">查看一号公路七晚行程和两份六天加州路线，试算一站多停半小时会怎样影响接下来的安排。</p>

[English](README.md) · **简体中文** | [打开行程手册](https://www.ccao2679.com/california-trip-handbook/) · [Chao Cao 的项目](https://www.ccao2679.com/projects/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/figures/overview-dark.svg">
  <img src="docs/figures/overview.png" alt="圣迭戈返程示例：14:15 离开巴尔博亚公园，还车后搭接驳，预计 15:05–15:40 到航站楼，目标是 15:55 前到达。">
</picture>

## 主要功能

- **选一天看行程。** 一号公路行程在旧金山住三晚，Cambria 一晚，洛杉矶三晚。三城自驾从旧金山出发，经洛杉矶和圣盖博谷到圣迭戈。洛杉矶自由行的航班往返达拉斯–沃思堡（DFW）和洛杉矶（LAX），市内以公共交通为主。每天可以查站点、当地时间和当晚住宿。
- **在地图上找到下一站。** 点时间轴上的地点，或放大地图点图钉，可查看景点入口、参观提示，用 Google Maps 打开单站或当天连续的地面路线。在景点卡里也可以搜索小红书，把想再看的帖子链接保存在当前浏览器。下次用同一浏览器打开同一网址即可找到。
- **知道哪些费用已经估入。** 洛杉矶方案有住宿、交通、餐饮和门票预算。三城方案列出已有参考价的机票小计，另外标出待估费用。金额和路上用时均为规划值。

## 使用示例

选择三城自驾的最后一天，展开逐站试算。若 **14:15** 离开巴尔博亚公园，开车 **15–30 分钟**到租车中心，留 **20 分钟**交车取行李，再用 **15–35 分钟**等车、搭接驳并走到航站楼，预计 **15:05–15:40** 到达。原定目标为 **15:55**。改变出发时间或还车耗时，就能看到余量变化。其他日期还可核对预约和有班次的接驳。出现风险时，页面会试算提前出发、缩短游览或跳过可选景点，给出有路程依据的调整。

## 架构

```mermaid
flowchart TD
  trips["地点、活动与费用"] --> app["app.js · 当前行程与日期"]
  app --> timeline["时间轴与预算"]
  app --> map["map.js · Leaflet 和 MapLibre"]
  tiles["OpenFreeMap 底图"] --> map
  app --> cards["景点详情"]
  cards --> bookmarks["xiaohongshu.js · 浏览器本地收藏"]
  app --> controls["逐站试算控件"]
  legs["路程估算、到达目标与停留时间"] --> controls
  controls --> engine["逐站时间计算"]
  controls --> advice["可用调整"]
  advice --> engine
```

## 本地运行

从仓库根目录用 Python 3 启动静态文件服务。

```sh
python3 -m http.server 8000
```

打开[本地行程手册](http://localhost:8000/)。入口是 [index.html](index.html)。使用手册无需账号、API 密钥或构建步骤。加载地图底图和打开外部链接需要联网。前往小红书后，平台可能要求登录。

## 文件结构

| 文件 | 用途 |
| --- | --- |
| `coast.js`、`california.js`、`los-angeles.js` | 每日安排、地点、资料和预算分项 |
| `*-travel-times.js`、`*-timing.js`、`*-simulation.js` | 各行程的交通估算、到达目标和试算初始值 |
| `route-timing.js`、`day-simulator*.js` | 倒推离开时间、计算到达区间、验证调整方案 |
| `app.js`、`map.js`、`xiaohongshu.js` | 网页交互、路线地图、按景点保存帖子 |
| `california-boundary.js`、`vendor/` | 加州州界及随项目提供的地图库与授权说明 |

地图注明 OpenFreeMap、OpenMapTiles 和 OpenStreetMap。加州州界来自美国人口普查局 2025 年制图边界数据。路线及公共交通的资料来源列在相应的估算数据中。[底图服务](https://openfreemap.org/) · [OpenStreetMap 署名](https://www.openstreetmap.org/copyright) · [人口普查局州界数据](https://www.census.gov/geographies/mapping-files/2025/geo/carto-boundary-file.html) · [地图库授权说明](vendor/)
