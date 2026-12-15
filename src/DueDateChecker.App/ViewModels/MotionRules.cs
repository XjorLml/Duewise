namespace DueDateChecker.App.ViewModels;

/// <summary>
/// Glass navigation motion (specs/glass-nav-transitions, decided 2026-12-15), kept free of MAUI and
/// Android types so it can be tested. Values follow the reviewed prototype (glass-nav.js). Durations
/// are in milliseconds and sizes in dp. The Android view animations in Platforms/Android/Resources/anim
/// repeat the durations; a test keeps the two in step.
/// </summary>
public static class MotionRules
{
    /// <summary>Tab switch: the old page drifts away and fades (ease-out).</summary>
    public const int TabExitMs = 220;

    /// <summary>Tab switch: the new page settles in from the side of the chosen tab (iOS curve).</summary>
    public const int TabEnterMs = 380;

    /// <summary>Push and pop (Details, Add/Edit, Reminders): a page slides over from the right.</summary>
    public const int PushMs = 460;

    /// <summary>The frosted pill inside a segmented switch slides to the chosen segment.</summary>
    public const int PillMs = 440;

    /// <summary>NQ4: with no sliding marker, the chosen tab's filled icon settles from a smaller scale.</summary>
    public const int SettleMs = 420;

    /// <summary>NQ4: the scale the chosen tab's icon settles from.</summary>
    public const double SettleFromScale = 0.86;

    /// <summary>Largest stretch of a segmented pill mid-slide (the bar's own pill stretched up to 18%;
    /// it is hidden by the filled marker, so only the smaller switch stretch ships).</summary>
    public const double PillMaxStretch = 0.14;

    /// <summary>The pill squashes vertically to this scale at its stretched midpoint.</summary>
    public const double PillMidHeightScale = 0.92;

    /// <summary>Where in the slide the stretch peaks, as a fraction of the duration.</summary>
    public const double PillStretchPeak = 0.45;

    /// <summary>
    /// The iOS curve cubic-bezier(.32,.72,0,1): progress for a time fraction in [0, 1]. Solves the
    /// curve's x(s) = t with Newton steps and falls back to bisection, so it is monotonic and exact
    /// at both ends.
    /// </summary>
    public static double IosCurve(double t) => CubicBezier(0.32, 0.72, 0, 1, t);

    /// <summary>A CSS cubic-bezier(x1, y1, x2, y2) timing function evaluated at <paramref name="t"/>.</summary>
    public static double CubicBezier(double x1, double y1, double x2, double y2, double t)
    {
        if (t <= 0) return 0;
        if (t >= 1) return 1;

        static double Sample(double a1, double a2, double s) => ((1 - 3 * a2 + 3 * a1) * s + (3 * a2 - 6 * a1)) * s * s + 3 * a1 * s;
        static double Slope(double a1, double a2, double s) => 3 * (1 - 3 * a2 + 3 * a1) * s * s + 2 * (3 * a2 - 6 * a1) * s + 3 * a1;

        var guess = t;
        for (var i = 0; i < 8; i++)
        {
            var error = Sample(x1, x2, guess) - t;
            if (Math.Abs(error) < 1e-7) return Sample(y1, y2, guess);
            var slope = Slope(x1, x2, guess);
            if (Math.Abs(slope) < 1e-6) break;
            guess -= error / slope;
        }

        double low = 0, high = 1;
        guess = t;
        for (var i = 0; i < 40; i++)
        {
            var x = Sample(x1, x2, guess);
            if (Math.Abs(x - t) < 1e-7) break;
            if (x < t) low = guess; else high = guess;
            guess = (low + high) / 2;
        }
        return Sample(y1, y2, guess);
    }

    /// <summary>
    /// Which side a newly chosen tab's page enters from: 1 from the right (a tab further right was
    /// chosen), -1 from the left, 0 for no tab-switch motion (first display or the same tab).
    /// </summary>
    public static int TabEntrySide(int fromIndex, int toIndex)
        => fromIndex < 0 || toIndex < 0 || fromIndex == toIndex ? 0 : Math.Sign(toIndex - fromIndex);

    /// <summary>
    /// The segmented pill's left edge and width for a segment, in a track of equal columns separated
    /// by <paramref name="spacing"/> (the Grid's ColumnSpacing).
    /// </summary>
    public static (double X, double Width) SegmentPill(int index, int count, double trackWidth, double spacing)
    {
        if (count <= 0 || trackWidth <= 0) return (0, 0);
        var width = Math.Max(0, (trackWidth - spacing * (count - 1)) / count);
        var clamped = Math.Clamp(index, 0, count - 1);
        return (clamped * (width + spacing), width);
    }

    /// <summary>How far a pill stretches for a slide of <paramref name="distance"/> dp (prototype: 1 dp per 900, at most 14%).</summary>
    public static double PillStretch(double distance) => Math.Min(PillMaxStretch, Math.Abs(distance) / 900);

    /// <summary>
    /// The pill's horizontal scale at linear progress <paramref name="t"/>: 1 at both ends, rising to
    /// 1 + <paramref name="stretch"/> at <see cref="PillStretchPeak"/>.
    /// </summary>
    public static double PillScaleX(double t, double stretch)
    {
        t = Math.Clamp(t, 0, 1);
        var wave = t <= PillStretchPeak ? t / PillStretchPeak : (1 - t) / (1 - PillStretchPeak);
        return 1 + stretch * Math.Sin(wave * Math.PI / 2);
    }

    /// <summary>The pill's vertical scale at linear progress <paramref name="t"/>; it squashes as it stretches.</summary>
    public static double PillScaleY(double t, double stretch)
        => stretch <= 0 ? 1 : 1 - (1 - PillMidHeightScale) * ((PillScaleX(t, stretch) - 1) / stretch);
}
