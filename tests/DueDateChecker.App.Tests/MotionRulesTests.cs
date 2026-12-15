using System.Xml.Linq;
using DueDateChecker.App.ViewModels;

namespace DueDateChecker.App.Tests;

/// <summary>Glass navigation motion rules (specs/glass-nav-transitions GN14, GN15 and GN20).</summary>
public sealed class MotionRulesTests
{
    [Fact]
    public void Ios_curve_starts_and_ends_exactly_and_never_goes_backwards()
    {
        Assert.Equal(0, MotionRules.IosCurve(0));
        Assert.Equal(1, MotionRules.IosCurve(1));
        Assert.Equal(0, MotionRules.IosCurve(-0.5));
        Assert.Equal(1, MotionRules.IosCurve(1.5));

        var previous = 0.0;
        for (var i = 1; i <= 200; i++)
        {
            var value = MotionRules.IosCurve(i / 200.0);
            Assert.True(value >= previous - 1e-9, $"curve fell at t={i / 200.0}");
            Assert.InRange(value, 0, 1);
            previous = value;
        }
    }

    [Fact]
    public void Ios_curve_is_fast_out_slow_in()
    {
        // cubic-bezier(.32,.72,0,1) covers most of the distance early, then settles.
        Assert.True(MotionRules.IosCurve(0.25) > 0.5);
        Assert.True(MotionRules.IosCurve(0.5) > 0.85);
        Assert.True(MotionRules.IosCurve(0.9) > 0.99);
    }

    [Fact]
    public void Cubic_bezier_matches_the_linear_curve()
    {
        foreach (var t in new[] { 0.1, 0.33, 0.5, 0.8 })
            Assert.Equal(t, MotionRules.CubicBezier(0.25, 0.25, 0.75, 0.75, t), 5);
    }

    [Theory]
    [InlineData(-1, 3, 0)] // first display: no motion
    [InlineData(3, 3, 0)]  // same tab
    [InlineData(1, 3, 1)]  // Calendar → Dues: enters from the right, across the Add slot
    [InlineData(3, 0, -1)] // Dues → Home: from the left
    [InlineData(4, 1, -1)]
    [InlineData(0, 4, 1)]
    public void Tab_entry_side_follows_the_chosen_tab(int from, int to, int expected)
        => Assert.Equal(expected, MotionRules.TabEntrySide(from, to));

    [Theory]
    [InlineData(320, 2)]
    [InlineData(390, 3)]
    [InlineData(430, 2)]
    public void Segment_pill_sits_exactly_on_each_segment(double track, int count)
    {
        const double spacing = 4; // SegmentedControl Host ColumnSpacing (UX44: 3 became 4)
        var width = (track - spacing * (count - 1)) / count;
        for (var index = 0; index < count; index++)
        {
            var (x, w) = MotionRules.SegmentPill(index, count, track, spacing);
            Assert.Equal(width, w, 6);
            Assert.Equal(index * (width + spacing), x, 6);
            Assert.True(x + w <= track + 1e-9);
        }
    }

    [Fact]
    public void Segment_pill_handles_unmeasured_tracks_and_out_of_range_indexes()
    {
        Assert.Equal((0d, 0d), MotionRules.SegmentPill(0, 0, 300, 3));
        Assert.Equal((0d, 0d), MotionRules.SegmentPill(1, 2, 0, 3));
        Assert.Equal(MotionRules.SegmentPill(1, 2, 300, 3), MotionRules.SegmentPill(7, 2, 300, 3));
        Assert.Equal(MotionRules.SegmentPill(0, 2, 300, 3), MotionRules.SegmentPill(-1, 2, 300, 3));
    }

    [Fact]
    public void Pill_stretch_peaks_mid_slide_and_is_capped()
    {
        Assert.Equal(0.1, MotionRules.PillStretch(90), 6);
        Assert.Equal(MotionRules.PillMaxStretch, MotionRules.PillStretch(400));
        Assert.Equal(MotionRules.PillMaxStretch, MotionRules.PillStretch(-400));

        var stretch = MotionRules.PillStretch(150);
        Assert.Equal(1, MotionRules.PillScaleX(0, stretch), 9);
        Assert.Equal(1, MotionRules.PillScaleX(1, stretch), 9);
        Assert.Equal(1 + stretch, MotionRules.PillScaleX(MotionRules.PillStretchPeak, stretch), 9);
        Assert.Equal(MotionRules.PillMidHeightScale, MotionRules.PillScaleY(MotionRules.PillStretchPeak, stretch), 9);
        Assert.Equal(1, MotionRules.PillScaleY(0.5, 0), 9);
        for (var i = 0; i <= 20; i++)
            Assert.InRange(MotionRules.PillScaleX(i / 20.0, stretch), 1, 1 + stretch + 1e-9);
    }

    /// <summary>The Android view animations repeat the durations; they must stay equal to the rules.</summary>
    [Theory]
    [InlineData("duewise_tab_enter_right.xml", MotionRules.TabEnterMs)]
    [InlineData("duewise_tab_enter_left.xml", MotionRules.TabEnterMs)]
    [InlineData("duewise_tab_exit_left.xml", MotionRules.TabExitMs)]
    [InlineData("duewise_tab_exit_right.xml", MotionRules.TabExitMs)]
    [InlineData("duewise_push_enter.xml", MotionRules.PushMs)]
    [InlineData("duewise_push_exit.xml", MotionRules.PushMs)]
    [InlineData("duewise_pop_enter.xml", MotionRules.PushMs)]
    [InlineData("duewise_pop_exit.xml", MotionRules.PushMs)]
    public void Android_animations_use_the_rule_durations(string file, int expectedMs)
    {
        var path = Path.Combine(RepoRoot(), "src", "DueDateChecker.App", "Platforms", "Android", "Resources", "anim", file);
        XNamespace android = "http://schemas.android.com/apk/res/android";
        var set = XDocument.Load(path).Root!;
        Assert.Equal("set", set.Name.LocalName);
        Assert.Equal(expectedMs.ToString(), (string?)set.Attribute(android + "duration"));
        Assert.NotNull(set.Attribute(android + "interpolator"));
    }

    private static string RepoRoot()
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null && !File.Exists(Path.Combine(directory.FullName, "AGENTS.md")))
            directory = directory.Parent;
        return directory?.FullName ?? throw new InvalidOperationException("Repository root not found.");
    }
}
