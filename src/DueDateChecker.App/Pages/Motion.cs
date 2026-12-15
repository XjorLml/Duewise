namespace DueDateChecker.App.Pages;

/// <summary>
/// UX43 (decided 2026-12-15, option A): small in-page motion and feedback. Disclosures turn their chevron
/// and fade the opened content in over 160 ms; Mark as paid confirms with a haptic. Both follow the system:
/// "Remove animations" makes disclosures instant, and the haptic uses Android's own touch-feedback setting.
/// </summary>
public static class Motion
{
    /// <summary>DESIGN §9 disclosure duration.</summary>
    public const uint DisclosureMs = 160;

    /// <summary>False when the system asks for no animation (Android "Remove animations").</summary>
    public static bool Enabled =>
#if ANDROID
        Android.Animation.ValueAnimator.AreAnimatorsEnabled();
#else
        true;
#endif

    /// <summary>Opens or closes a collapsible row (UX47): the down chevron turns up while open.</summary>
    public static void SetDisclosure(VisualElement body, Glyph chevron, bool open, bool animate = true)
    {
        chevron.Kind = "down";
        body.CancelAnimations();
        chevron.CancelAnimations();
        body.IsVisible = open;
        var angle = open ? 180 : 0;
        if (!animate || !Enabled)
        {
            chevron.Rotation = angle;
            body.Opacity = 1;
            return;
        }
        _ = chevron.RotateToAsync(angle, DisclosureMs, Easing.CubicOut);
        if (!open) return;
        body.Opacity = 0;
        _ = body.FadeToAsync(1, DisclosureMs, Easing.CubicOut);
    }

    /// <summary>A confirm haptic after a saved payment (Android 11+; older versions use a short tick).
    /// Android skips it when the user has turned touch feedback off.</summary>
    public static void Confirm(VisualElement source)
    {
#if ANDROID
        if (source.Handler?.PlatformView is not Android.Views.View view) return;
        var feedback = OperatingSystem.IsAndroidVersionAtLeast(30)
            ? Android.Views.FeedbackConstants.Confirm
            : Android.Views.FeedbackConstants.VirtualKey;
        view.PerformHapticFeedback(feedback);
#endif
    }
}
