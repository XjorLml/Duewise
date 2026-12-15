namespace DueDateChecker.App.Pages;

/// <summary>
/// The floating bottom bar's height over root pages, in MAUI units (specs/glass-nav-transitions GQ1,
/// decided 2026-12-15). The glass bar floats over the page so content scrolls beneath it. Root pages
/// add this much bottom clearance, so their last row, Settings' Save bar and the end of a list stay
/// above the bar. The Android renderer reports the height of the dock (raised Add disc, card and
/// system navigation inset). It stays 0 where no renderer reports it.
/// </summary>
public static class BottomBarInset
{
    public static double Height { get; private set; }

    public static event EventHandler? Changed;

    /// <summary>Called by the platform bar after layout; ignores sub-unit changes so layout settles.</summary>
    public static void Report(double height)
    {
        if (height < 0 || Math.Abs(height - Height) < 0.5) return;
        Height = height;
        Changed?.Invoke(null, EventArgs.Empty);
    }
}
