using System.Runtime.Versioning;
using Android.Content;
using Android.Views;
using AGraphics = Android.Graphics;
using AView = Android.Views.View;

namespace DueDateChecker.App.Platforms.Android;

/// <summary>
/// The frosted backdrop behind the glass bottom bar (GQ1/GQ4, decided 2026-12-15; prototype
/// glass-nav.css: backdrop blur 22 px, saturation 180%). Android has no backdrop blur for views, so
/// this draws the page's recorded frame, offset to the card's position, through a blur and saturation
/// <see cref="AGraphics.RenderEffect"/>, clipped to the card's rounded outline. The translucent card
/// draws its surface tint on top. Android 12+ only. Older versions show a more opaque card without blur.
/// The effect covers only the card's bounds, so the GPU never blurs the whole screen.
/// </summary>
[SupportedOSPlatform("android31.0")]
internal sealed class GlassBackdrop : AView, ViewTreeObserver.IOnPreDrawListener
{
    private readonly AView _page;
    private readonly Func<AGraphics.RenderNode?> _pageNode;
    private readonly AView _card;
    private readonly AGraphics.RenderNode _blurred = new("duewise-glass");
    private readonly int[] _pageAt = new int[2];
    private readonly int[] _selfAt = new int[2];

    public GlassBackdrop(Context context, AView page, Func<AGraphics.RenderNode?> pageNode, AView card, float cornerRadiusPx, float blurRadiusPx) : base(context)
    {
        _page = page;
        _pageNode = pageNode;
        _card = card;
        ImportantForAccessibility = ImportantForAccessibility.No;
        OutlineProvider = new RoundedOutline(cornerRadiusPx);
        ClipToOutline = true;
        SetWillNotDraw(false);

        var saturation = new AGraphics.ColorMatrix();
        saturation.SetSaturation(1.8f);
        var blur = AGraphics.RenderEffect.CreateBlurEffect(blurRadiusPx, blurRadiusPx, AGraphics.Shader.TileMode.Clamp!);
        _blurred.SetRenderEffect(AGraphics.RenderEffect.CreateColorFilterEffect(new AGraphics.ColorMatrixColorFilter(saturation), blur));
    }

    protected override void OnAttachedToWindow()
    {
        base.OnAttachedToWindow();
        ViewTreeObserver?.AddOnPreDrawListener(this);
    }

    protected override void OnDetachedFromWindow()
    {
        ViewTreeObserver?.RemoveOnPreDrawListener(this);
        base.OnDetachedFromWindow();
    }

    /// <summary>
    /// Redraws the backdrop when the page beneath changed since its last draw (scrolling, a page
    /// transition, new content). The check matters: invalidating on every pre-draw would schedule the
    /// next frame forever, because this view is not part of the page.
    /// </summary>
    public bool OnPreDraw()
    {
        if (_card.IsShown && _page.IsDirty) Invalidate();
        return true;
    }

    protected override void OnDraw(AGraphics.Canvas? canvas)
    {
        if (canvas is null || !canvas.IsHardwareAccelerated || Width <= 0 || Height <= 0 || _pageNode() is not { } page) return;
        _page.GetLocationInWindow(_pageAt);
        GetLocationInWindow(_selfAt);
        _blurred.SetPosition(0, 0, Width, Height);
        var recording = _blurred.BeginRecording();
        try
        {
            recording.Translate(_pageAt[0] - _selfAt[0], _pageAt[1] - _selfAt[1]);
            recording.DrawRenderNode(page);
        }
        finally
        {
            _blurred.EndRecording();
        }
        canvas.DrawRenderNode(_blurred);
    }

    private sealed class RoundedOutline(float radius) : ViewOutlineProvider
    {
        public override void GetOutline(AView? view, AGraphics.Outline? outline)
        {
            if (view is null || outline is null) return;
            outline.SetRoundRect(0, 0, view.Width, view.Height, radius);
            outline.Alpha = 1f; // an opaque outline, so the backdrop casts the card's shadow
        }
    }
}
