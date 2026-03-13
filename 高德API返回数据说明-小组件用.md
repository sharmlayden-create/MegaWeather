# 高德 API 返回数据列说明（小组件用）

MegaWeather 当前使用的接口及返回字段一览，便于做桌面小组件时只取必要数据。

---

## 一、天气查询接口（同一地址，参数不同）

**请求地址：** `https://restapi.amap.com/v3/weather/weatherInfo`

| 参数 | 说明 |
|------|------|
| key | 必填，Web 服务 Key |
| city | 必填，城市 **adcode**（6 位，如 110100） |
| extensions | `base` = 实况；`all` = 预报 |

---

### 1. 实况天气（extensions=base）

**请求示例：**  
`GET .../weatherInfo?city=110100&key=xxx&extensions=base`

**返回根字段：**

| 字段 | 类型 | 说明 |
|------|------|------|
| status | string | "1" 成功，"0" 失败 |
| count | string | 结果数量 |
| info | string | 状态信息 |
| infocode | string | 状态码，10000 为正确 |
| **lives** | **array** | **实况天气列表，一般 1 条** |

**lives[0] 单条实况数据：**

| 字段 | 类型 | 说明 | 小组件建议 |
|------|------|------|------------|
| province | string | 省份名 | 可选展示 |
| city | string | 城市名 | ✅ 主标题 |
| adcode | string | 区域编码 | 用于再次请求 |
| **weather** | **string** | **天气现象（汉字）** | ✅ 如「晴」「多云」「阴」 |
| **temperature** | **string** | **实时气温（℃）** | ✅ 主数字 |
| winddirection | string | 风向 | 可选 |
| windpower | string | 风力（级） | 可选 |
| **humidity** | **string** | **湿度** | 可选 |
| reporttime | string | 数据发布时间 | 可选 |

**说明：** 实况每小时更新多次，小组件可优先用 `temperature` + `weather` + `city`。

---

### 2. 预报天气（extensions=all）

**请求示例：**  
`GET .../weatherInfo?city=110100&key=xxx&extensions=all`

**返回根字段：** 同上，多一个 **forecasts**（或 **forecast**，以实际返回为准）。

**forecasts[0] 单条预报城市：**

| 字段 | 类型 | 说明 |
|------|------|------|
| city | string | 城市名称 |
| adcode | string | 城市编码 |
| province | string | 省份名称 |
| reporttime | string | 预报发布时间 |
| **casts** | **array** | 预报列表，按天（当天起） |

**casts[] 单日预报（元素 cast）：**

| 字段 | 类型 | 说明 | 小组件建议 |
|------|------|------|------------|
| **date** | **string** | 日期，如 "2025-03-12" | ✅ 日期展示 |
| week | string | 星期几 | 可选 |
| **dayweather** | **string** | 白天天气现象 | ✅ |
| nightweather | string | 夜间天气现象 | 可选 |
| **daytemp** | **string** | 白天温度（℃） | ✅ 最高温 |
| **nighttemp** | **string** | 夜间温度（℃） | ✅ 最低温 |
| daywind | string | 白天风向 | 可选 |
| nightwind | string | 夜间风向 | 可选 |
| daypower | string | 白天风力 | 可选 |
| nightpower | string | 夜间风力 | 可选 |

**说明：** 预报每天约 8、11、18 点更新；小组件用 `casts[0]` 的 `daytemp`/`nighttemp`/`dayweather` 即可做「今天」摘要。

---

## 二、本应用已用字段汇总（小组件可复用）

从 **实况** 取：

- `city`、`weather`、`temperature`、`winddirection`、`windpower`、`humidity`

从 **预报** 取：

- `forecasts[0].casts[0].date`、`dayweather`、`daytemp`、`nighttemp`
- 更多天：`casts[1]`、`casts[2]`…

小组件最少展示建议：

- 城市：`lives[0].city`
- 当前：`lives[0].temperature` + `lives[0].weather`
- 今日温区：`forecasts[0].casts[0].daytemp` / `nighttemp`（或 `dayweather`）

---

## 三、地理编码接口（仅搜索城市时用）

**请求地址：** `https://restapi.amap.com/v3/geocode/geo`

**请求参数：** `address=城市名&key=xxx`

**返回中与小组件相关：**  
`geocodes[0].adcode`、`geocodes[0].city`、`geocodes[0].province` — 小组件若只展示「当前选中的城市」，一般用主应用已存的 `adcode`/`city` 即可，无需再调地理编码。

---

## 四、小组件数据流建议

1. **主应用**：把当前选中的 `adcode`、`city` 以及最近一次请求的实况/预报结果写入共享存储（如 SharedPreferences / Capacitor 插件 / 本地文件）。
2. **小组件**：从共享存储读 `city`、`temperature`、`weather`、`daytemp`、`nighttemp` 等，按需展示；若需刷新，可用同一 `adcode` 调上述天气接口再写回存储。

---

## 五、天气现象取值说明

`weather` / `dayweather` / `nightweather` 为高德给出的汉字描述，例如：晴、多云、阴、小雨、雷阵雨等。具体枚举见高德文档「天气结果对照表」。小组件可按字符串匹配或映射为图标。

---

*文档依据高德 Web 服务「天气查询」接口说明整理，用于 MegaWeather 桌面小组件开发。*
