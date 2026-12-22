using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Reflection;
using System.Windows.Forms;

// Paint independently of WebView2, including the period before navigation starts.
sealed class Opening : Control
{
    readonly Bitmap dusk = Art("Dusk.jpg"), title = Art("Legend.png");
    readonly Font caption = new("Microsoft YaHei", 23, FontStyle.Bold, GraphicsUnit.Pixel);
    readonly Timer timer = new() { Interval = 32 };
    readonly Stopwatch clock = new();
    static readonly string[] stages = { "正在启动九灵远征", "正在载入世界地图", "正在集结萌宠", "准备出发" };
    static readonly PointF[] leaf = { new(-1,0), new(-.42f,-.16f), new(-.63f,-.61f), new(-.1f,-.38f), new(.1f,-1), new(.32f,-.4f), new(.93f,-.57f), new(.55f,-.07f), new(.98f,.24f), new(.23f,.34f), new(-.17f,.8f), new(-.14f,.34f) };
    public int Stage;
    float progress, revealAt, radius;
    public event Action Finished;

    static Bitmap Art(string name)
    {
        using var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(name);
        using var image = Image.FromStream(stream);
        return new Bitmap(image);
    }

    public Opening()
    {
        Dock = DockStyle.Fill;
        DoubleBuffered = true;
        ResizeRedraw = true;
        BackColor = Color.FromArgb(22, 6, 30);
        timer.Tick += (_, _) => {
            float t = (float)clock.Elapsed.TotalSeconds;
            float target = Stage == 3 ? 1 : Stage == 2 ? .92f : Stage == 1 ? .63f : .29f;
            progress = Math.Min(target, Math.Min(t / 2.35f, progress + .036f));
            Invalidate();
            if (progress < 1 || t < 2.5f) return;
            if (revealAt == 0) revealAt = t;
            float u = Math.Min(1, (t-revealAt)/.62f);
            if (u >= 1) {
                timer.Stop();
                Finished?.Invoke();
                return;
            }
            if (u == 0 || Width == 0 || Height == 0) return;
            // Reveal the live map from the fox's pendant, never a screenshot.
            radius = 1010*u*u*(3-2*u);
            float scale = Math.Min(Width/1600f, Height/910f);
            using var path = new GraphicsPath();
            path.AddEllipse(Width*.5f+(77-radius)*scale, Height*.5f+(10-radius)*scale, 2*radius*scale, 2*radius*scale);
            var cover = new Region(ClientRectangle);
            cover.Exclude(path);
            Region = cover;
        };
    }

    public void Play()
    {
        clock.Start();
        timer.Start();
        Refresh();
    }

    static void Star(Graphics g, float x, float y, float size)
    {
        g.FillEllipse(Brushes.LightYellow, x-size*.2f, y-size*.2f, size*.4f, size*.4f);
        g.FillPolygon(Brushes.LemonChiffon, new PointF[] {
            new(x-size,y),new(x-size*.12f,y-size*.1f),new(x,y-size*1.3f),new(x+size*.12f,y-size*.1f),
            new(x+size,y),new(x+size*.12f,y+size*.1f),new(x,y+size*1.3f),new(x-size*.12f,y+size*.1f)
        });
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        var g = e.Graphics;
        float t = (float)clock.Elapsed.TotalSeconds;
        float scale = Math.Min(Width / 1600f, Height / 910f);
        if (scale <= 0) return;
        g.TranslateTransform((Width-1600*scale)/2, (Height-910*scale)/2);
        g.ScaleTransform(scale,scale);
        g.SmoothingMode = SmoothingMode.AntiAlias;
        g.DrawImage(dusk, 0, 0, 1600, 910);
        float rise = MathF.Pow(Math.Max(0, 1-t/.92f), 3);
        g.DrawImage(title, 100, 122+rise*85, 760, 300);
        using var brush = new SolidBrush(Color.Gold);
        for (int i=0;i<68;i++) {
            float u = (i*.618f+t*(.09f+.018f*(i%5)))%1;
            float x = (i*617)%1600+32*MathF.Sin(t+i), y = 804-u*790;
            float r = (2+i%4)*MathF.Sin(u*MathF.PI);
            brush.Color = Color.FromArgb(54,255,134,22);
            g.FillEllipse(brush,x-r*2,y-r*2,r*4,r*4);
            brush.Color = Color.FromArgb(230,255,234,137);
            g.FillEllipse(brush,x-r*.5f,y-r*.5f,r,r);
        }
        for(int i=0;i<12;i++) {
            float u = (i*.257f+t*(.128f+.022f*(i%4)))%1;
            float angle = t*2.8f+i*5;
            float size = 9+5*(i%3);
            var state = g.Save();
            g.TranslateTransform((i*379+460*u)%1770-90+48*MathF.Sin(angle),u*850-40);
            g.RotateTransform(90*MathF.Sin(i+t*2)+u*180);
            g.ScaleTransform(size, size*(.65f+.32f*MathF.Cos(angle)));
            brush.Color = Color.FromArgb((int)(220*MathF.Sin(MathF.PI*u)),255,63+23*(i%4),17);
            g.FillPolygon(brush,leaf);
            g.Restore(state);
        }
        Star(g, 877, 465, 10+7*MathF.Sin(t*5));
        Star(g, 231, 158+rise*85, 18*Math.Max(0,MathF.Sin(4*t-2)));
        Star(g, 672, 251+rise*85, 13*Math.Max(0,MathF.Sin(4*t-4)));
        float end = 156+1288*progress;
        brush.Color = Color.FromArgb(116,78,76);
        g.FillRectangle(brush,156,815,1288,6);
        using var gold = new LinearGradientBrush(new Point(156,0),new Point(1444,0),Color.DarkOrange,Color.LemonChiffon);
        g.FillRectangle(gold,156,815,end-156,6);
        Star(g,end,818,14);
        using var format = new StringFormat { Alignment=StringAlignment.Center };
        g.DrawString(stages[Stage],caption,Brushes.PapayaWhip,800,839,format);
        if (radius > 0) {
            using var edge = new Pen(Color.FromArgb(85,255,152,22), 32);
            for(int i=0;i<3;i++){
                g.DrawEllipse(edge,877-radius,465-radius,radius*2,radius*2);
                edge.Width = i==0 ? 14 : 6;
                edge.Color = i==0 ? Color.Orange : Color.LemonChiffon;
            }
            for(int i=0;i<24;i++){
                float a = i*MathF.PI/12+t;
                Star(g,877+radius*MathF.Cos(a),465+radius*MathF.Sin(a),i%3==0?22:10);
            }
        }
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) {
            timer.Dispose();
            dusk.Dispose();
            title.Dispose();
            caption.Dispose();
        }
        base.Dispose(disposing);
    }
}
