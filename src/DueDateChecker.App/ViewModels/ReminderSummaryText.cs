using DueDateChecker.Core.Domain;

namespace DueDateChecker.App.ViewModels;

/// <summary>UX17 (decided 2026-12-15, option A, adapted to the root-header bell): one wording for the saved
/// reminder state, shared by the header bell and Settings → Reminders. Display only; it never prompts.</summary>
public static class ReminderSummaryText
{
    /// <summary>Settings row caption: "On · 09:00 Manila · day before" or "Off".</summary>
    public static string For(ReminderSettings settings) => settings.Enabled
        ? $"On · {Time(settings)} Manila{(settings.DayBefore ? " · day before" : "")}"
        : "Off";

    /// <summary>The bell's spoken name: "Reminders on, 09:00 Manila" or "Reminders off".</summary>
    public static string Spoken(ReminderSettings settings)
        => settings.Enabled ? $"Reminders on, {Time(settings)} Manila" : "Reminders off";

    /// <summary>The bell draws "bell" while on and "bell_off" in the due-soon (amber) colour while off.</summary>
    public static string GlyphFor(ReminderSettings settings) => settings.Enabled ? "bell" : "bell_off";

    private static string Time(ReminderSettings settings) => $"{TimeSpan.FromMinutes(settings.MinuteOfDay):hh\\:mm}";
}
