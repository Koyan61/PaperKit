// PaperKit desktop shell: one small exe that shows the web app in the WebView2 engine built into Windows 10/11.
// The app files travel inside the exe (resource "payload", see PaperKit.csproj) and are unpacked once per build to
// %LOCALAPPDATA%\PaperKit\app-<version>-<build>; the page is served from there as https://paperkit.app/ (a real secure
// origin, so workers, offline OCR and the installed fonts work, which file:// does not allow).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.IO.Pipes;
using System.Linq;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Win32;

static class Program
{
    public const string Origin = "https://paperkit.app";
    public const string FileHost = "https://file.paperkit.app/"; // files handed over by Windows are fetched from here
    const string RuntimeUrl = "https://developer.microsoft.com/microsoft-edge/webview2/";
    public static string Root, Cache, SmokeOut;
    static readonly string Pipe = "PaperKit.open." + Environment.UserName;

    [STAThread]
    static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        try
        {
            string pdf = args.FirstOrDefault(a => a.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase) && File.Exists(a)); // "Open with" passes the file path
            if (pdf != null) pdf = Path.GetFullPath(pdf);
            SmokeOut = Environment.GetEnvironmentVariable("PAPERKIT_SMOKE");
            bool first;
            using (var one = new Mutex(true, "PaperKit.SingleInstance", out first))
            {
                if (!first && SmokeOut == null) { HandOver(pdf); return 0; } // a second start hands its file to the open window
                Root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PaperKit");
                Unpack();
                AppDomain.CurrentDomain.AssemblyResolve += (s, e) =>
                { // the WebView2 SDK DLLs are part of the payload, not separate files next to the exe
                    string f = Path.Combine(Cache, "bin", new AssemblyName(e.Name).Name + ".dll");
                    return File.Exists(f) ? Assembly.LoadFrom(f) : null;
                };
                return Run(pdf, first);
            }
        }
        catch (Exception e) { MessageBox.Show(e.ToString(), "PaperKit", MessageBoxButtons.OK, MessageBoxIcon.Error); return 1; }
    }

    [MethodImpl(MethodImplOptions.NoInlining)] // keeps WebView2 types out of Main, which runs before the DLLs can be found
    static int Run(string pdf, bool listen)
    {
        CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(Cache, "bin"));
        string v = null; try { v = CoreWebView2Environment.GetAvailableBrowserVersionString(); } catch { }
        if (string.IsNullOrEmpty(v))
        {
            if (MessageBox.Show("PaperKit needs the Microsoft Edge WebView2 Runtime, which is not installed on this computer.\n\n" +
                "It is free: download the \"Evergreen Bootstrapper\" from\n" + RuntimeUrl + "\nand start PaperKit again.\n\nOpen the download page now?",
                "PaperKit", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) == DialogResult.Yes) Process.Start(RuntimeUrl);
            return 2;
        }
        if (SmokeOut == null) Register();
        var form = new MainForm(pdf);
        if (listen && SmokeOut == null) new Thread(() => Listen(form)) { IsBackground = true }.Start();
        Application.Run(form);
        return 0;
    }

    // ---------- the app files inside the exe ----------
    static void Unpack()
    {
        var asm = typeof(Program).Assembly;
        Cache = Path.Combine(Root, "app-" + asm.GetName().Version.ToString(3) + "-" + asm.ManifestModule.ModuleVersionId.ToString("N").Substring(0, 8));
        if (!Directory.Exists(Cache))
        {
            Directory.CreateDirectory(Root);
            string tmp = Cache + ".tmp"; if (Directory.Exists(tmp)) Directory.Delete(tmp, true);
            byte[] packed; using (var s = asm.GetManifestResourceStream("payload")) { packed = new byte[s.Length]; s.Read(packed, 0, packed.Length); }
            using (var zip = new ZipArchive(new MemoryStream(Lzms.Unpack(packed)))) zip.ExtractToDirectory(tmp);
            try { Directory.Move(tmp, Cache); } catch (IOException) { if (!Directory.Exists(Cache)) throw; } // another start was faster
        }
        foreach (string d in Directory.GetDirectories(Root, "app-*")) // older versions
            if (!string.Equals(d, Cache, StringComparison.OrdinalIgnoreCase)) try { Directory.Delete(d, true); } catch { }
    }

    // ---------- "Open with" for PDF files, for this user only ----------
    static void Register()
    {
        try
        {
            string exe = Application.ExecutablePath, cmd = "\"" + exe + "\" \"%1\"", cls = @"Software\Classes\";
            using (var k = Registry.CurrentUser.CreateSubKey(cls + @"PaperKit.pdf")) { k.SetValue("", "PDF Document"); k.SetValue("FriendlyTypeName", "PDF Document"); }
            using (var k = Registry.CurrentUser.CreateSubKey(cls + @"PaperKit.pdf\DefaultIcon")) k.SetValue("", "\"" + exe + "\",0");
            using (var k = Registry.CurrentUser.CreateSubKey(cls + @"PaperKit.pdf\shell\open\command")) k.SetValue("", cmd);
            using (var k = Registry.CurrentUser.CreateSubKey(cls + @".pdf\OpenWithProgids")) k.SetValue("PaperKit.pdf", "");
            string app = cls + @"Applications\" + Path.GetFileName(exe);
            using (var k = Registry.CurrentUser.CreateSubKey(app)) k.SetValue("FriendlyAppName", "PaperKit");
            using (var k = Registry.CurrentUser.CreateSubKey(app + @"\SupportedTypes")) k.SetValue(".pdf", "");
            using (var k = Registry.CurrentUser.CreateSubKey(app + @"\shell\open\command")) k.SetValue("", cmd);
        }
        catch { } // the program works without it
    }

    // ---------- single instance ----------
    [DllImport("user32.dll")] static extern bool AllowSetForegroundWindow(int pid);
    static void HandOver(string pdf)
    {
        AllowSetForegroundWindow(-1); // lets the open window come to the front
        using (var c = new NamedPipeClientStream(".", Pipe, PipeDirection.Out))
        {
            c.Connect(5000);
            byte[] b = Encoding.UTF8.GetBytes(pdf ?? ""); c.Write(b, 0, b.Length);
        }
    }
    static void Listen(MainForm form)
    {
        for (; ; )
            try
            {
                using (var s = new NamedPipeServerStream(Pipe, PipeDirection.In))
                {
                    s.WaitForConnection();
                    string file = new StreamReader(s, Encoding.UTF8).ReadToEnd();
                    form.BeginInvoke((Action)(() => form.Front(file)));
                }
            }
            catch { Thread.Sleep(500); }
    }

    public static string Js(string s) // a JSON string
    {
        var b = new StringBuilder("\"");
        foreach (char c in s)
            if (c == '"' || c == '\\') b.Append('\\').Append(c);
            else if (c < ' ' || c == (char)0x2028 || c == (char)0x2029) b.Append("\\u").Append(((int)c).ToString("x4"));
            else b.Append(c);
        return b.Append('"').ToString();
    }
}

// Windows' own compression (cabinet.dll, Windows 8 and later): LZMS packs the payload about a quarter smaller than zip.
static class Lzms
{
    [DllImport("cabinet.dll", SetLastError = true)] static extern bool CreateDecompressor(uint alg, IntPtr alloc, out IntPtr h);
    [DllImport("cabinet.dll", SetLastError = true)] static extern bool Decompress(IntPtr h, byte[] src, IntPtr n, byte[] dst, IntPtr cap, out IntPtr size);
    [DllImport("cabinet.dll")] static extern bool CloseDecompressor(IntPtr h);
    public static byte[] Unpack(byte[] src)
    {
        IntPtr h, size;
        if (!CreateDecompressor(5, IntPtr.Zero, out h)) throw new IOException("Decompressor: error " + Marshal.GetLastWin32Error());
        try
        {
            Decompress(h, src, (IntPtr)src.Length, null, IntPtr.Zero, out size); // asks for the unpacked size
            var dst = new byte[(long)size];
            if (!Decompress(h, src, (IntPtr)src.Length, dst, (IntPtr)dst.Length, out size)) throw new IOException("The program file is damaged (error " + Marshal.GetLastWin32Error() + ").");
            return dst;
        }
        finally { CloseDecompressor(h); }
    }
}

class MainForm : Form
{
    // Defines window.desktop, the bridge app.js already uses (see README, "Desktop program").
    const string Bridge = @"(() => {
  if (window.top !== window || location.origin !== '" + Program.Origin + @"') return;
  let onOpen = null, n = 0; const waits = {};
  chrome.webview.addEventListener('message', e => { const m = e.data;
    if (m.t === 'open') fetch(m.url).then(r => r.arrayBuffer()).then(b => onOpen && onOpen(m.name, new Uint8Array(b)));
    else if (m.t === 'shot') { const f = waits[m.id]; delete waits[m.id]; if (f) f(m.data); }
    else if (m.t === 'paste') document.execCommand('insertText', false, m.text);
  });
  window.desktop = {
    onOpenFile: cb => { onOpen = cb; },
    ready: () => chrome.webview.postMessage('ready'),
    paste: () => chrome.webview.postMessage('paste'),
    capture: () => new Promise(ok => { waits[++n] = ok; chrome.webview.postMessage('capture:' + n); }),
  };
})();";
    // true when the page would block leaving (unsaved changes): asks its own beforeunload handlers
    const string AskUnload = "(()=>{const e=document.createEvent('BeforeUnloadEvent');e.initEvent('beforeunload',false,true);window.dispatchEvent(e);return e.defaultPrevented||e.returnValue!==''})()";

    readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(0xd2, 0xd2, 0xd2) };
    readonly Dictionary<string, string> files = new Dictionary<string, string>();
    string pending; bool loaded, closing; int fileNo;
    CoreWebView2Environment env;
    CoreWebView2 Core { get { return web.CoreWebView2; } }

    public MainForm(string pdf)
    {
        pending = pdf; Text = "PaperKit"; BackColor = Color.FromArgb(0xd2, 0xd2, 0xd2);
        using (var s = typeof(Program).Assembly.GetManifestResourceStream("icon")) Icon = new Icon(s);
        ClientSize = new Size(1360, 860); MinimumSize = new Size(900, 600); StartPosition = FormStartPosition.CenterScreen;
        if (Program.SmokeOut == null) WindowState = FormWindowState.Maximized;
        else { StartPosition = FormStartPosition.Manual; Location = new Point(-32000, -32000); ShowInTaskbar = false; } // the build check runs out of sight
        Controls.Add(web);
        Load += async (s, e) => { try { await Init(); } catch (Exception x) { MessageBox.Show(this, x.ToString(), "PaperKit", MessageBoxButtons.OK, MessageBoxIcon.Error); closing = true; Close(); } };
        FormClosing += OnClosing;
    }

    async Task Init()
    {
        bool smoke = Program.SmokeOut != null;
        string data = Path.Combine(Program.Root, smoke ? "WebView2-smoke" : "WebView2"); // the build check never touches the user's settings
        if (smoke && Directory.Exists(data)) try { Directory.Delete(data, true); } catch { }
        env = await CoreWebView2Environment.CreateAsync(null, data);
        await web.EnsureCoreWebView2Async(env);
        // installed fonts and clipboard text without a prompt or a first click, nothing else (the PermissionRequested handler below is the fallback)
        try { await Core.CallDevToolsProtocolMethodAsync("Browser.grantPermissions", "{\"origin\":\"" + Program.Origin + "\",\"permissions\":[\"localFonts\",\"clipboardReadWrite\",\"clipboardSanitizedWrite\"]}"); } catch { }
        var st = Core.Settings;
        st.AreDevToolsEnabled = false; st.IsStatusBarEnabled = false; st.IsZoomControlEnabled = false; st.AreBrowserAcceleratorKeysEnabled = false;
        st.IsGeneralAutofillEnabled = false; st.IsPasswordAutosaveEnabled = false; st.IsSwipeNavigationEnabled = false;
        Core.SetVirtualHostNameToFolderMapping(new Uri(Program.Origin).Host, Path.Combine(Program.Cache, "app"), CoreWebView2HostResourceAccessKind.Allow);
        await Core.AddScriptToExecuteOnDocumentCreatedAsync(Bridge);
        Core.WebMessageReceived += OnMessage;
        Core.DocumentTitleChanged += (s, e) => Text = Core.DocumentTitle;
        Core.PermissionRequested += (s, e) => e.State = e.Uri.StartsWith(Program.Origin) && (e.PermissionKind == CoreWebView2PermissionKind.LocalFonts ||
            e.PermissionKind == CoreWebView2PermissionKind.ClipboardRead) ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny;
        Core.NavigationStarting += (s, e) => { if (loaded) e.Cancel = true; }; // the app is one page: nothing navigates away from it
        Core.NewWindowRequested += (s, e) => e.Handled = true;
        Core.NavigationCompleted += (s, e) => { if (!loaded) { loaded = true; if (smoke) Smoke(); } };
        Core.AddWebResourceRequestedFilter(Program.FileHost + "*", CoreWebView2WebResourceContext.All);
        Core.WebResourceRequested += OnFileRequest;
        Core.DownloadStarting += OnDownload;
        Core.Navigate(Program.Origin + "/index.html");
    }

    void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        string m; try { m = e.TryGetWebMessageAsString(); } catch { return; }
        if (m == "ready") { if (pending != null) { SendFile(pending); pending = null; } }
        else if (m == "paste") { string t = Clipboard.GetText(); if (t.Length > 0) Core.PostWebMessageAsJson("{\"t\":\"paste\",\"text\":" + Program.Js(t) + "}"); }
        else if (m.StartsWith("capture:")) Shot(m.Substring(8));
        else if (m.StartsWith("smoke:") && Program.SmokeOut != null) SmokeDone(m.Substring(6));
    }

    async void Shot(string id) // a picture of the window contents, for the colour pipette
    {
        string png = "";
        try
        {
            using (var ms = new MemoryStream()) { await Core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, ms); png = "data:image/png;base64," + Convert.ToBase64String(ms.ToArray()); }
        }
        catch { }
        Core.PostWebMessageAsJson("{\"t\":\"shot\",\"id\":" + int.Parse(id) + ",\"data\":\"" + png + "\"}");
    }

    void SendFile(string file)
    {
        if (!File.Exists(file)) { MessageBox.Show(this, "Could not open " + file, "PaperKit", MessageBoxButtons.OK, MessageBoxIcon.Error); return; }
        string id = (++fileNo).ToString(); files[id] = file;
        Core.PostWebMessageAsJson("{\"t\":\"open\",\"name\":" + Program.Js(Path.GetFileName(file)) + ",\"url\":\"" + Program.FileHost + id + "\"}");
    }
    void OnFileRequest(object sender, CoreWebView2WebResourceRequestedEventArgs e)
    {
        string file;
        if (!e.Request.Uri.StartsWith(Program.FileHost) || !files.TryGetValue(e.Request.Uri.Substring(Program.FileHost.Length), out file)) return;
        files.Remove(e.Request.Uri.Substring(Program.FileHost.Length));
        try { e.Response = env.CreateWebResourceResponse(new MemoryStream(File.ReadAllBytes(file)), 200, "OK", "Content-Type: application/pdf\r\nAccess-Control-Allow-Origin: " + Program.Origin); }
        catch
        {
            e.Response = env.CreateWebResourceResponse(null, 404, "Not Found", "Access-Control-Allow-Origin: " + Program.Origin);
            BeginInvoke((Action)(() => MessageBox.Show(this, "Could not open " + file, "PaperKit", MessageBoxButtons.OK, MessageBoxIcon.Error)));
        }
    }

    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
    public void Front(string file) // a second start: come to the front and open its file
    {
        if (WindowState == FormWindowState.Minimized) ShowWindow(Handle, 9);
        SetForegroundWindow(Handle); Activate();
        if (!string.IsNullOrEmpty(file)) { if (loaded && Core != null) SendFile(file); else pending = file; }
    }

    void OnDownload(object sender, CoreWebView2DownloadStartingEventArgs e) // the page's <a download> files: ask where to put them
    {
        var wait = e.GetDeferral(); e.Handled = true;
        BeginInvoke((Action)(() =>
        {
            try
            {
                string ext = Path.GetExtension(e.ResultFilePath).TrimStart('.');
                using (var d = new SaveFileDialog { FileName = Path.GetFileName(e.ResultFilePath), Filter = (ext.Length > 0 ? ext.ToUpperInvariant() + "|*." + ext + "|" : "") + "*.*|*.*", OverwritePrompt = true })
                    if (d.ShowDialog(this) == DialogResult.OK) e.ResultFilePath = d.FileName; else e.Cancel = true;
            }
            finally { wait.Complete(); }
        }));
    }

    async void OnClosing(object sender, FormClosingEventArgs e)
    {
        if (closing || Core == null || !loaded) return;
        e.Cancel = true; // decided below, after asking the page
        bool block = false; try { block = await Core.ExecuteScriptAsync(AskUnload) == "true"; } catch { }
        if (block && MessageBox.Show(this, "There are unsaved changes.\n\nClose PaperKit and lose them?", "PaperKit", MessageBoxButtons.YesNo, MessageBoxIcon.Question, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
        closing = true; Close();
    }

    // ---------- build check: PAPERKIT_SMOKE=<result file> PAPERKIT_SMOKE_SCRIPT=<tools/smoke.js> ----------
    async void Smoke()
    {
        var cap = new System.Windows.Forms.Timer { Interval = 120000 }; cap.Tick += (s, e) => SmokeDone("{\"error\":\"timeout\"}"); cap.Start();
        try
        {
            string js = "(\n" + File.ReadAllText(Environment.GetEnvironmentVariable("PAPERKIT_SMOKE_SCRIPT")) + "\n).then(r => JSON.stringify(r, null, 1), e => JSON.stringify({ error: String(e) })).then(t => chrome.webview.postMessage('smoke:' + t))";
            await Core.CallDevToolsProtocolMethodAsync("Runtime.evaluate", "{\"userGesture\":true,\"expression\":" + Program.Js(js) + "}");
        }
        catch (Exception x) { SmokeDone("{\"error\":" + Program.Js(x.Message) + "}"); }
    }
    void SmokeDone(string json) { File.WriteAllText(Program.SmokeOut, json); Environment.Exit(0); }
}
