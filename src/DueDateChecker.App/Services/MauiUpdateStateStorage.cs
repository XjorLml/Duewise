using System.Globalization;
using DueDateChecker.Core.Updates;

namespace DueDateChecker.App.Services;

/// <summary>
/// specs/update-check: the update-check state in MAUI Preferences under its own keys, separate from the F04
/// preferences value. A missing or unreadable value falls back to its default; a stored page address is
/// checked again before it can be opened.
/// </summary>
public sealed class MauiUpdateStateStorage : IUpdateStateStorage
{
    private const string Prefix = "duewise.update.";
    private const string AutomaticKey = Prefix + "automatic";
    private const string AttemptKey = Prefix + "last_attempt";
    private const string SuccessKey = Prefix + "last_success";
    private const string VersionKey = Prefix + "latest_version";
    private const string PageKey = Prefix + "latest_page";
    private const string DismissedKey = Prefix + "dismissed";

    public UpdateCheckState Read()
    {
        var store = Preferences.Default;
        LatestRelease? latest = null;
        if (ReleaseVersion.TryParse(store.Get<string?>(VersionKey, null), out var version) &&
            LatestRelease.TrustedPage(store.Get<string?>(PageKey, null)) is { } page)
            latest = new(version, page);
        return new(
            AutomaticChecks: store.Get(AutomaticKey, true),
            LastAttemptUtc: TimeOf(store.Get<string?>(AttemptKey, null)),
            LastSuccessUtc: TimeOf(store.Get<string?>(SuccessKey, null)),
            Latest: latest,
            Dismissed: ReleaseVersion.TryParse(store.Get<string?>(DismissedKey, null), out var dismissed) ? dismissed : null);
    }

    public void Write(UpdateCheckState state)
    {
        var store = Preferences.Default;
        store.Set(AutomaticKey, state.AutomaticChecks);
        SetOrRemove(AttemptKey, state.LastAttemptUtc?.ToString("O", CultureInfo.InvariantCulture));
        SetOrRemove(SuccessKey, state.LastSuccessUtc?.ToString("O", CultureInfo.InvariantCulture));
        SetOrRemove(VersionKey, state.Latest?.Version.ToString());
        SetOrRemove(PageKey, state.Latest?.Page.AbsoluteUri);
        SetOrRemove(DismissedKey, state.Dismissed?.ToString());

        static void SetOrRemove(string key, string? value)
        {
            if (value is null) Preferences.Default.Remove(key);
            else Preferences.Default.Set(key, value);
        }
    }

    private static DateTimeOffset? TimeOf(string? text)
        => DateTimeOffset.TryParseExact(text, "O", CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var value) ? value : null;
}
