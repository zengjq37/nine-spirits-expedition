using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

sealed class GameWindow : Form
{
    const string Page = "https://nine-spirits.invalid/index.html";
    const string DesktopControls = """
        document.addEventListener('DOMContentLoaded',async()=>{
          document.body.inert=true
          chrome.webview.postMessage('artwork')
          window.suspendGame=()=>{
            if(mode==='battle'&&phase==='play'&&!paused)pause()
            else checkpoint()
          }
          $('#export').onclick=()=>chrome.webview.postMessage(JSON.stringify(profile))
          document.addEventListener('keydown',e=>{
            if(e.key==='F11'&&!e.repeat){
              e.preventDefault()
              chrome.webview.postMessage('fullscreen')
            }
          })
          try{
            await artworkReady
            await document.fonts.ready
            await Promise.all([...document.images].filter(im=>im.src&&!im.complete).map(im=>im.decode()))
            if(!document.querySelector('.stage')||Object.values(images).some(im=>!im.naturalWidth))throw Error()
            requestAnimationFrame(()=>requestAnimationFrame(()=>chrome.webview.postMessage('mapReady')))
          }catch{chrome.webview.postMessage('loadFailed')}
        })
        """;
    WebView2 game;
    Opening opening;
    long lastRecovery;
    readonly string profile = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "NineSpirits", "Profile");
    Rectangle previousBounds;
    FormWindowState previousState;
    bool closing;

    [STAThread]
    static void Main()
    {
        using var single = new Mutex(true, @"Local\NineSpirits.Game", out bool first);
        if (!first) {
            MessageBox.Show("游戏已打开，请切换到原来的窗口。", "九灵远征");
            return;
        }
        ApplicationConfiguration.Initialize();
        Application.Run(new GameWindow());
    }

    public GameWindow()
    {
        Text = "萌宠大战僵尸 · 九灵远征 · 金熊特效版     |     F11 全屏";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = Color.FromArgb(23, 46, 39);
        MinimumSize = new Size(800, 480);
        StartPosition = FormStartPosition.CenterScreen;
        var area = Screen.PrimaryScreen.WorkingArea;
        int width = Math.Min(1600, Math.Min(area.Width - 80, (area.Height - 100) * 1800 / 1024));
        ClientSize = new Size(width, width * 1024 / 1800);
        ShowOpening();
        Shown += (_, _) => Start();
        Deactivate += (_, _) => { if (!closing) game?.CoreWebView2?.ExecuteScriptAsync("window.suspendGame?.()"); };
        FormClosing += CloseGame;
    }

    void ShowOpening()
    {
        opening?.Dispose();
        opening = new Opening();
        opening.Finished += () => {
            if (closing || IsDisposed) return;
            opening.Dispose();
            opening = null;
            game.CoreWebView2.ExecuteScriptAsync("document.body.inert=false");
            game.Focus();
        };
        Controls.Add(opening);
        opening.BringToFront();
    }

    async void Start()
    {
        try {
            opening.Play();
            game = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = BackColor };
            Controls.Add(game);
            opening.BringToFront();
            // Keep the transparent battle canvas and scenery on the same software
            // rendering path. GPU resets were dropping only the combat layer at 2x.
            var options = new CoreWebView2EnvironmentOptions { AdditionalBrowserArguments = "--disable-gpu" };
            var env = await CoreWebView2Environment.CreateAsync(null, profile, options);
            if (IsDisposed) return;
            await game.EnsureCoreWebView2Async(env);
            var core = game.CoreWebView2;
            var view = game;
            core.ProcessFailed += (_, args) => {
                var kind = args.ProcessFailedKind;
                if (kind is CoreWebView2ProcessFailedKind.RenderProcessExited or CoreWebView2ProcessFailedKind.BrowserProcessExited)
                    BeginInvoke(() => Recover(view, kind));
            };
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.IsPinchZoomEnabled = false;
            game.AllowExternalDrop = false;
            core.NewWindowRequested += (_, args) => args.Handled = true;
            core.NavigationCompleted += (_, args) => {
                if (!args.IsSuccess && opening != null && !closing && game == view)
                    BeginInvoke(() => Recover(view, CoreWebView2ProcessFailedKind.RenderProcessExited));
            };
            core.NavigationStarting += (_, args) => args.Cancel = args.Uri != Page;
            core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All, CoreWebView2WebResourceRequestSourceKinds.All);
            core.WebResourceRequested += (_, args) => {
                args.Response = args.Request.Uri == Page
                    ? env.CreateWebResourceResponse(Assembly.GetExecutingAssembly().GetManifestResourceStream("game.html"),
                        200, "OK", "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store")
                    : env.CreateWebResourceResponse(null, 404, "Not Found", "");
            };
            core.WebMessageReceived += (_, args) => {
                if (args.Source != Page) return;
                string message = args.TryGetWebMessageAsString();
                if (closing || view != game) return;
                if (message == "artwork" && opening != null) opening.Stage = 2;
                else if (message == "mapReady" && opening != null) opening.Stage = 3;
                else if (message == "loadFailed") BeginInvoke(() => Recover(view, CoreWebView2ProcessFailedKind.RenderProcessExited));
                else if (message == "fullscreen") ToggleFullscreen();
                else if (message.Length <= 1000000 && message.StartsWith("{"))
                    BeginInvoke(() => Export(message));
            };
            await core.AddScriptToExecuteOnDocumentCreatedAsync(DesktopControls);
            if (IsDisposed || closing) return;
            opening.Stage = 1;
            core.Navigate(Page);
        }
        catch (Exception error) {
            if (IsDisposed) return;
            MessageBox.Show(this, "无法启动游戏。请检查 Microsoft Edge WebView2 运行时。\n" + error.Message, "九灵远征");
            Close();
        }
    }

    void Recover(WebView2 view, CoreWebView2ProcessFailedKind kind)
    {
        if (closing || IsDisposed || game != view) return;
        long now = Environment.TickCount64;
        if (lastRecovery != 0 && now - lastRecovery < 10000 &&
            MessageBox.Show(this, "画面连续中断。是否从最近一次自动存档重新加载？", "九灵远征",
                MessageBoxButtons.RetryCancel) != DialogResult.Retry) {
            closing = true;
            Close();
            return;
        }
        lastRecovery = now;
        ShowOpening();
        if (kind == CoreWebView2ProcessFailedKind.RenderProcessExited) {
            opening.Play();
            opening.Stage = 1;
            game.CoreWebView2.Reload();
        } else {
            game.Dispose();
            Start();
        }
    }

    void Export(string data)
    {
        using var dialog = new SaveFileDialog { Filter = "游戏存档 (*.json)|*.json", FileName = "九灵远征存档.json" };
        if (dialog.ShowDialog(this) != DialogResult.OK) return;
        try { File.WriteAllText(dialog.FileName, data); }
        catch (Exception error) { MessageBox.Show(this, "导出失败。\n" + error.Message, "九灵远征"); }
    }

    void ToggleFullscreen()
    {
        if (FormBorderStyle != FormBorderStyle.None) {
            var monitor = Screen.FromControl(this);
            previousState = WindowState;
            previousBounds = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = monitor.Bounds;
        } else {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = previousBounds;
            WindowState = previousState;
        }
    }

    async void CloseGame(object sender, FormClosingEventArgs e)
    {
        if (closing || game?.CoreWebView2 == null) return;
        e.Cancel = true;
        closing = true;
        try {
            await game.CoreWebView2.ExecuteScriptAsync("window.suspendGame?.()").WaitAsync(TimeSpan.FromSeconds(2));
        }
        catch (Exception error) when (error is TimeoutException || error is InvalidOperationException) { }
        finally { if (!IsDisposed) BeginInvoke(Close); }
    }
}
