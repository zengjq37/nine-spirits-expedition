# 萌宠大战僵尸·九灵远征

一款 Windows 单机塔防游戏。玩家收集九系萌宠，在网格战场抵挡僵尸、恶魔和首领。

当前开源版本：`2.10.3`

[![点击观看 2.10.3 最新有声实机视频](docs/media/gameplay-2.10.3.jpg)](https://github.com/zengjq37/nine-spirits-expedition/releases/download/v2.10.3/gameplay-2.10.3-with-audio.mp4)

[观看／下载最新有声实机视频（24 秒）](https://github.com/zengjq37/nine-spirits-expedition/releases/download/v2.10.3/gameplay-2.10.3-with-audio.mp4)。使用当前 2.10.3 源码重新录制，保留游戏配乐与战斗音效；演示阵容预先布置，不代表新档开局资源。

## 怎么玩

开局用饼干召唤萌宠，把它们放进草地格子。远程宠物负责输出，近战宠物挡住敌人；九种属性各有灼烧、冻结、雷击、地刺等效果。守住多波进攻并击败首领即可通关，再用奖励解锁宠物、升阶和挑战无限副本。

## 下载 Windows EXE

1. 打开 [v2.10.3 下载页](https://github.com/zengjq37/nine-spirits-expedition/releases/tag/v2.10.3)。
2. 展开页面底部的 **Assets**。
3. 下载 `九灵远征-2.10.3-金熊特效版.exe`。
4. 双击 EXE 开始游戏，无需安装。

首次启动若 Windows 弹出安全提示，请先核对下载地址确实属于本仓库，再选择“更多信息”继续运行。游戏需要 Microsoft Edge WebView2 Runtime；Windows 10/11 通常已经自带。

## 内容

- 50 个主线关卡，轻松、普通、困难三档难度
- 22 只萌宠与金、木、水、火、土、雷、风、暗、光九系机制
- 金矿副本、东瀛岛无限副本、灵石增幅、灵草升阶和皮肤系统
- 6 帧敌人行走/攻击动画、属性特效、首领与空投机制
- 本地存档、阵容记忆、2 倍速和 Windows 启动动画

游戏玩法受经典网格塔防启发。项目不包含《植物大战僵尸》的代码或素材，也与其权利人无关。

## 直接运行源码

需要 Python 3.10 或更高版本。构建脚本只使用 Python 标准库。

```powershell
python build.py
Start-Process '.\outputs\萌宠大战僵尸·九灵远征.html'
```

浏览器版存档保存在浏览器本地存储中。清理浏览器数据前请在游戏内导出存档。

## 构建 Windows 版

需要 Windows、.NET 10 SDK 和 Microsoft Edge WebView2 Runtime。

```powershell
python build.py
dotnet publish .\platforms\windows\NineSpirits.csproj -c Release -o .\publish
```

生成文件位于 `publish/NineSpirits.exe`。Windows 版存档位于用户本机应用数据目录，不会写入源码目录。

## 操作

- 鼠标选择宠物并放入格子
- 再次点击已选宠物或按 `Esc` 取消选择
- 点击饼干立即拾取；未点击时 2.3 秒后自动拾取
- `F11` 切换全屏

## 目录

- `src/`：游戏逻辑、界面和样式
- `assets/`：角色、敌人、地图和特效素材
- `platforms/windows/`：WinForms + WebView2 启动器
- `build.py`：将源码和素材打包成单个离线 HTML

## 贡献

欢迎提交 Issue 和 Pull Request。修改角色动画时，请保持完整行走、攻击动作和稳定脚底锚点；不要用单张图平移代替动画帧。

## 许可

代码和项目自有美术采用 [MIT + NO ANTHROPIC](LICENSE)。所有人均可按许可证使用，但 Anthropic 及代表其行事的人员不获得许可。该限制使它属于 source-available，而非 OSI 定义的开源许可证。第三方运行时仍遵循各自许可证。

