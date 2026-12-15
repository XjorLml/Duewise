using System.Net.Http.Headers;
using DueDateChecker.Core.Updates;

namespace DueDateChecker.App.Services;

public enum UpdateCheckOutcome { Available, UpToDate, Failed }

/// <summary>Where <see cref="UpdateCheckState"/> is kept. Kept apart from preferences and the dues database.</summary>
public interface IUpdateStateStorage
{
    UpdateCheckState Read();
    void Write(UpdateCheckState state);
}

/// <summary>
/// Asks GitHub for the latest published release (specs/update-check). This is the app's only network use.
/// A failed check changes nothing but the time of the last attempt, never throws and never touches dues,
/// reminders or preferences (UC05). Only one check runs at a time (UC06). Called on the UI thread.
/// </summary>
public sealed class UpdateCheckService
{
    /// <summary>A reply larger than this is not a release description; it is ignored.</summary>
    internal const int MaxReplyBytes = 1024 * 1024;
    internal static readonly TimeSpan RequestTimeout = TimeSpan.FromSeconds(10);

    private readonly HttpClient _http;
    private readonly IUpdateStateStorage _storage;
    private readonly TimeProvider _clock;
    private Task<UpdateCheckOutcome>? _running;

    public UpdateCheckService(HttpClient http, IUpdateStateStorage storage, TimeProvider clock, string installedVersion)
    {
        _http = http;
        _storage = storage;
        _clock = clock;
        InstalledText = installedVersion;
        // UC09: a local or Debug build carries the project default "1.0", which is not a release version.
        Installed = ReleaseVersion.TryParse(installedVersion, out var version) ? version : null;
        try { State = storage.Read(); }
        catch (Exception) { State = new(); }
    }

    /// <summary>The version string the app was built with, shown as is for a development build.</summary>
    public string InstalledText { get; }

    /// <summary>The installed release version, or null for a development build.</summary>
    public ReleaseVersion? Installed { get; }

    public UpdateCheckState State { get; private set; }

    public bool IsChecking { get; private set; }

    /// <summary>Raised on the calling thread whenever <see cref="State"/> or <see cref="IsChecking"/> changes.</summary>
    public event EventHandler? Changed;

    /// <summary>UC06: runs when the app opens or returns, only when a check is due. Never throws.</summary>
    public Task CheckAutomaticallyAsync()
        => State.IsAutomaticCheckDue(Installed, _clock.GetUtcNow()) ? Run() : Task.CompletedTask;

    /// <summary>UC05, UC07: Settings' Check now, which works with the switch off and in development builds.</summary>
    public Task<UpdateCheckOutcome> CheckNowAsync() => Run();

    /// <summary>UC04: hide the Dues banner for the version on offer; a later version shows it again.</summary>
    public void Dismiss()
    {
        if (State.Latest is not { } latest || State.Dismissed == latest.Version) return;
        Update(State with { Dismissed = latest.Version });
    }

    /// <summary>UC07: applies at once. Off means no automatic request and no banner.</summary>
    public void SetAutomaticChecks(bool on)
    {
        if (State.AutomaticChecks != on) Update(State with { AutomaticChecks = on });
    }

    private Task<UpdateCheckOutcome> Run()
    {
        if (_running is { IsCompleted: false }) return _running;
        IsChecking = true;
        Changed?.Invoke(this, EventArgs.Empty);
        return _running = CheckAsync();
    }

    private async Task<UpdateCheckOutcome> CheckAsync()
    {
        var attempt = _clock.GetUtcNow();
        LatestRelease? latest;
        try { latest = await FetchAsync(); }
        catch (Exception) { latest = null; } // No connection, timeout, TLS or DNS failure: nothing to show (UC05).
        IsChecking = false;
        Update(latest is null
            ? State with { LastAttemptUtc = attempt }
            : State with { LastAttemptUtc = attempt, LastSuccessUtc = attempt, Latest = latest });
        return latest is null ? UpdateCheckOutcome.Failed
            : State.IsUpdateAvailable(Installed) ? UpdateCheckOutcome.Available : UpdateCheckOutcome.UpToDate;
    }

    private async Task<LatestRelease?> FetchAsync()
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, LatestRelease.LatestReleaseEndpoint);
        request.Headers.Accept.ParseAdd("application/vnd.github+json");
        request.Headers.TryAddWithoutValidation("X-GitHub-Api-Version", "2022-11-28");
        // UC10: GitHub requires a user agent; it names only the app and its version.
        request.Headers.UserAgent.Add(new ProductInfoHeaderValue("Duewise", Installed?.ToString() ?? "dev"));
        using var timeout = new CancellationTokenSource(RequestTimeout);
        using var response = await _http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, timeout.Token);
        // 404 (no published release), 403/429 (rate limit) and server errors all count as a failed check.
        if (!response.IsSuccessStatusCode) return null;
        if (response.Content.Headers.ContentLength > MaxReplyBytes) return null;
        var json = await response.Content.ReadAsStringAsync(timeout.Token);
        return json.Length > MaxReplyBytes ? null : LatestRelease.Parse(json);
    }

    private void Update(UpdateCheckState state)
    {
        State = state;
        try { _storage.Write(state); }
        catch (Exception) { } // Keep the new state for this session; the next start reads the old one.
        Changed?.Invoke(this, EventArgs.Empty);
    }
}
