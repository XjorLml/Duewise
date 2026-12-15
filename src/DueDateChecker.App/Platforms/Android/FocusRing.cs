using Android.Content.Res;
using Android.Graphics.Drawables;
using AColor = Android.Graphics.Color;
using AView = Android.Views.View;

namespace DueDateChecker.App.Platforms.Android;

/// <summary>
/// UX40 (decided 2026-12-15, option A): the keyboard and D-pad focus ring. A 2 dp ring in the focus colour
/// at the button's edge, with a 2 dp gap in the page colour inside it, so it shows on any fill, the lime
/// button included. Drawn as the view's foreground for the focused state only; touch never shows it,
/// because Android does not focus buttons in touch mode.
/// </summary>
internal static class FocusRing
{
    private const float RingDp = 2;
    private const float GapDp = 2;

    public static void Apply(AView view, double cornerRadiusDp)
    {
        var density = view.Context?.Resources?.DisplayMetrics?.Density ?? 1f;
        var dark = Microsoft.Maui.Controls.Application.Current?.RequestedTheme == AppTheme.Dark;
        var focus = Token(dark ? "FocusDark" : "FocusLight");
        var page = Token(dark ? "BackgroundDark" : "BackgroundLight");
        var radius = (float)Math.Max(0, cornerRadiusDp) * density;

        var ring = new GradientDrawable();
        ring.SetCornerRadius(radius);
        ring.SetStroke((int)Math.Round(RingDp * density), focus);
        ring.SetColor(AColor.Transparent);
        var gap = new GradientDrawable();
        gap.SetCornerRadius(Math.Max(0, radius - RingDp * density));
        gap.SetStroke((int)Math.Round(GapDp * density), page);
        gap.SetColor(AColor.Transparent);
        var layers = new LayerDrawable([ring, gap]);
        var inset = (int)Math.Round(RingDp * density);
        layers.SetLayerInset(1, inset, inset, inset, inset);

        var states = new StateListDrawable();
        states.AddState([global::Android.Resource.Attribute.StateFocused], layers);
        states.AddState([], new ColorDrawable(AColor.Transparent));
        view.Foreground = states;
    }

    private static AColor Token(string key)
    {
        var color = Microsoft.Maui.Controls.Application.Current?.Resources.TryGetValue(key, out var value) == true && value is Color c ? c : Colors.Black;
        return new AColor((byte)(color.Red * 255), (byte)(color.Green * 255), (byte)(color.Blue * 255), (byte)(color.Alpha * 255));
    }
}
