using System.Globalization;
using DueDateChecker.App.ViewModels;

namespace DueDateChecker.App.Services;

/// <summary>
/// UX21: the last export time and the last time the Dashboard's copy suggestion was closed, in MAUI
/// Preferences under their own keys, apart from the F04 preferences value. A missing or unreadable value
/// reads as never.
/// </summary>
public sealed class MauiBackupStateStorage : IBackupStateStorage
{
    private const string ExportKey = "duewise.backup.last_export";
    private const string DismissedKey = "duewise.backup.suggestion_dismissed";

    public BackupState Read() => new(TimeOf(Preferences.Default.Get<string?>(ExportKey, null)),
        TimeOf(Preferences.Default.Get<string?>(DismissedKey, null)));

    public void Write(BackupState state)
    {
        SetOrRemove(ExportKey, state.LastExportUtc);
        SetOrRemove(DismissedKey, state.DismissedUtc);
    }

    private static void SetOrRemove(string key, DateTimeOffset? value)
    {
        if (value is { } time) Preferences.Default.Set(key, time.ToString("O", CultureInfo.InvariantCulture));
        else Preferences.Default.Remove(key);
    }

    private static DateTimeOffset? TimeOf(string? text)
        => DateTimeOffset.TryParseExact(text, "O", CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var value) ? value : null;
}
