# 九灵远征 Windows 版

这是面向 Windows 11 x64 的免安装桌面游戏。Windows 10 x64 需要按具体版本验证。Windows 7 和 32 位系统不在支持范围内。WinForms 管理游戏窗口、全屏和存档导出。WebView2 加载编译进 EXE 的游戏和美术资源。游戏不需要联网。EXE 包含 .NET 运行时。电脑需安装 Microsoft Edge WebView2 运行时。

启动时会显示原生开场动画。游戏会等待地图、字体和图片准备好，再开放操作。

按 F11 切换全屏，P 暂停，Esc 取消选中。战斗中切换窗口会暂停。关掉窗口后，下次在地图选择“继续战斗”。确认“返回地图”会放弃当前战斗，保留已有星级和解锁记录。

本地进度位于当前 Windows 账户的 `%LOCALAPPDATA%\NineSpirits\Profile`。从网页版迁移时，在原浏览器的地图页选择“导出存档”，再在 EXE 的地图页选择“导入存档”，确认关卡数后载入。更换电脑前也可以这样备份。

战斗每 5 秒自动保存一次，暂停或进入强化选择时也会保存。画布中断时，游戏会暂停并在画布恢复后重绘。渲染进程意外退出后，游戏会尝试重新加载地图，点击“继续战斗”即可读取最近的自动存档。

## 构建

在 Windows 安装 Python 3 和 .NET 10 SDK。从解压后的工程根目录运行以下命令。首次发布需要联网获取 NuGet 包。

```powershell
python build.py
dotnet publish platforms/windows/NineSpirits.csproj -c Release -o outputs/windows
```

只需分发生成的 `outputs/windows/NineSpirits.exe`。可改名。工程固定了 WebView2 SDK 版本。重建时保留游戏的本地域名、存档键和配置目录，已安装版本才能继续读取进度。

## 检查

先关闭游戏，在工程根目录运行 `npm install`。执行 `node tests/windows.cjs` 可用独立测试存档验证启动、全屏、存档导入、暂停、退出续玩与放弃战斗。传入 EXE 路径作为首个参数可测试改名后的文件。测试在 `work` 下写入截图和临时配置。执行 `npm test` 可复测战斗和关卡逻辑。
