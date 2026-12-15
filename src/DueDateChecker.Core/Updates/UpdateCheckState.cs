namespace DueDateChecker.Core.Updates;

/// <summary>
/// What the app keeps about update checks (specs/update-check UC10): the switch, when it last tried, the
/// latest release it found and the version the user dismissed. No dues, settings or reply text.
/// </summary>
/// <param name="LastAttemptUtc">Any check, successful or not; drives the 24-hour limit.</param>
/// <param name="LastSuccessUtc">The last check that read a release; Settings shows it as "Last checked".</param>
public sealed record UpdateCheckState(
    bool AutomaticChecks = true,
    DateTimeOffset? LastAttemptUtc = null,
    DateTimeOffset? LastSuccessUtc = null,
    LatestRelease? Latest = null,
    ReleaseVersion? Dismissed = null)
{
    /// <summary>UC06: an automatic check runs at most once in this period, whether the last one worked or not.</summary>
    public static readonly TimeSpan CheckInterval = TimeSpan.FromHours(24);

    /// <summary>
    /// UC06, UC07, UC09: an automatic check runs only with the switch on, in a release build (one whose
    /// version is <c>X.Y.Z</c>), and when no attempt was made in the last 24 hours. A last attempt in the
    /// future (the clock was moved back) does not block checks forever.
    /// </summary>
    public bool IsAutomaticCheckDue(ReleaseVersion? installed, DateTimeOffset now)
        => AutomaticChecks && installed is not null
           && (LastAttemptUtc is not { } last || now - last >= CheckInterval || last > now);

    /// <summary>UC01, UC03: the latest release found is newer than this release build.</summary>
    public bool IsUpdateAvailable(ReleaseVersion? installed)
        => installed is { } current && Latest is { } latest && latest.Version > current;

    /// <summary>UC01, UC04, UC07: Dues shows the banner for a newer version unless it was dismissed or checks are off.</summary>
    public bool ShowsBanner(ReleaseVersion? installed)
        => AutomaticChecks && IsUpdateAvailable(installed) && Dismissed != Latest!.Version;
}
