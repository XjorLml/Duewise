using Android.Animation;
using AndroidX.Fragment.App;
using DueDateChecker.App.ViewModels;
using Microsoft.Maui.Controls.Platform.Compatibility;
using Microsoft.Maui.Platform;

namespace DueDateChecker.App.Platforms.Android;

/// <summary>
/// Page motion for the glass navigation (GQ1/GQ2, decided 2026-12-15; DESIGN motion). Shell swaps
/// pages with fragment transactions, and this renderer chooses their animations:
/// <list type="bullet">
/// <item>Tab switch: cross-slide. The old page drifts 6% of the width (about 24 dp) away and fades in
/// 220 ms; the new page settles in from the side of the chosen tab in 380 ms. Shell does not animate
/// tab switches itself, so this turns animation on for them.</item>
/// <item>Push (Details, Add/Edit, Reminders): the new page slides over from the right in 460 ms while
/// the old one moves 30% left and dims. Pop runs the reverse.</item>
/// <item>Reduced motion: with system animations off, every change is instant.</item>
/// </list>
/// The animations are view animations in Resources/anim on the iOS curve (Resources/interpolator). They
/// move only translation and alpha.
/// </summary>
internal sealed class DuewiseShellItemRenderer(IShellContext context) : ShellItemRenderer(context)
{
    private int _shownIndex = -1;
    private int _entrySide;

    protected override Task<bool> HandleFragmentUpdate(ShellNavigationSource navSource, ShellSection shellSection, Page page, bool animated)
    {
        var motion = ValueAnimator.AreAnimatorsEnabled();
        if (navSource != ShellNavigationSource.ShellSectionChanged || ShellItem is not { } item)
            return base.HandleFragmentUpdate(navSource, shellSection, page, animated && motion);

        var index = item.Items.IndexOf(shellSection);
        _entrySide = MotionRules.TabEntrySide(_shownIndex, index);
        _shownIndex = index;
        var slide = motion && _entrySide != 0;
        var result = base.HandleFragmentUpdate(navSource, shellSection, page, slide);
        // During an animated change MAUI paints the navigation area black, so a pushed-over page dims.
        // Tab pages fade, and they fade over the page canvas instead of black.
        if (slide) GetNavigationTarget()?.SetBackgroundColor(Canvas().ToPlatform());
        return result;
    }

    protected override void SetupAnimation(ShellNavigationSource navSource, FragmentTransaction t, Page page)
    {
        switch (navSource)
        {
            case ShellNavigationSource.ShellSectionChanged:
                if (_entrySide > 0)
                    t.SetCustomAnimations(Resource.Animation.duewise_tab_enter_right, Resource.Animation.duewise_tab_exit_left);
                else
                    t.SetCustomAnimations(Resource.Animation.duewise_tab_enter_left, Resource.Animation.duewise_tab_exit_right);
                break;
            case ShellNavigationSource.Push:
                t.SetCustomAnimations(Resource.Animation.duewise_push_enter, Resource.Animation.duewise_push_exit);
                break;
            case ShellNavigationSource.Pop:
            case ShellNavigationSource.PopToRoot:
                t.SetCustomAnimations(Resource.Animation.duewise_pop_enter, Resource.Animation.duewise_pop_exit);
                break;
            default:
                base.SetupAnimation(navSource, t, page);
                break;
        }
    }

    /// <summary>The page canvas colour (DESIGN background token) for the app's current theme.</summary>
    private static Color Canvas()
    {
        var app = Microsoft.Maui.Controls.Application.Current;
        var key = app?.RequestedTheme == AppTheme.Dark ? "BackgroundDark" : "BackgroundLight";
        return app?.Resources.TryGetValue(key, out var value) == true && value is Color color ? color : Colors.Transparent;
    }
}
