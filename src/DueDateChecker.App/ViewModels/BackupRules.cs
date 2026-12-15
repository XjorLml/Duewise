using System.Globalization;

namespace DueDateChecker.App.ViewModels;

/// <summary>UX21 (decided 2026-12-15, option A): when the last export happened, and when the user last
/// closed the Dashboard's suggestion. Times are UTC instants; nothing about the dues themselves is stored.</summary>
public sealed record BackupState(DateTimeOffset? LastExportUtc = null, DateTimeOffset? DismissedUtc = null);

/// <summary>Where <see cref="BackupState"/> lives (MAUI Preferences on the phone, memory in tests).</summary>
public interface IBackupStateStorage
{
    BackupState Read();
    void Write(BackupState state);
}

/// <summary>The PRD UX05 suggestion rule, kept free of MAUI so the App tests can check its boundaries.</summary>
public static class BackupRules
{
    /// <summary>Both waits are 30 days: an export older than this is stale, and a closed suggestion stays hidden this long.</summary>
    public static readonly TimeSpan Interval = TimeSpan.FromDays(30);

    /// <summary>Show "Save a copy of your dues" when there is at least one active due, a due changed after
    /// the last export (or there has been none), that export is more than 30 days old (or missing), and the
    /// suggestion was not closed in the last 30 days.</summary>
    public static bool ShouldSuggest(BackupState state, int activeCount, DateTimeOffset? newestChangeUtc, DateTimeOffset now)
    {
        if (activeCount == 0) return false;
        if (state.DismissedUtc is { } dismissed && now - dismissed < Interval) return false;
        if (state.LastExportUtc is not { } exported) return true;
        return now - exported > Interval && newestChangeUtc is { } changed && changed > exported;
    }

    /// <summary>Settings → Your data: "Last exported 07 Nov 2026" in Manila, or "Not exported yet".</summary>
    public static string LastExportText(BackupState state) => state.LastExportUtc is { } exported
        ? $"Last exported {TimeZoneInfo.ConvertTime(exported, ManilaCalendar.Zone).ToString("dd MMM yyyy", CultureInfo.InvariantCulture)}"
        : "Not exported yet";
}

/// <summary>For tests and for running without stored state: keeps the value in memory.</summary>
public sealed class MemoryBackupStateStorage : IBackupStateStorage
{
    private BackupState _state = new();
    public BackupState Read() => _state;
    public void Write(BackupState state) => _state = state;
}
