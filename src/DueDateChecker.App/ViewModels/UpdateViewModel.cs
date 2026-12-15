using System.Globalization;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using DueDateChecker.App.Services;

namespace DueDateChecker.App.ViewModels;

/// <summary>
/// specs/update-check: Settings' "App updates" card and the Dues banner. One instance for the app, so a
/// dismissal or a finished check shows on both pages at once.
/// </summary>
public partial class UpdateViewModel : ObservableObject
{
    private readonly UpdateCheckService _updates;
    private readonly TimeProvider _clock;
    private bool _manualCheckFailed;
    private bool _openFailed;

    public UpdateViewModel(UpdateCheckService updates, TimeProvider clock)
    {
        _updates = updates;
        _clock = clock;
        updates.Changed += (_, _) => Refresh();
        Refresh();
    }

    [ObservableProperty] private string _versionText = "";
    [ObservableProperty] private string _statusText = "";
    [ObservableProperty] private string _availableText = "";
    [ObservableProperty] private bool _isAvailable;
    [ObservableProperty] private bool _showsBanner;
    [ObservableProperty] private bool _isChecking;

    /// <summary>UC07: the Settings switch. Applies at once; it is not part of the Save draft.</summary>
    public bool AutomaticChecks
    {
        get => _updates.State.AutomaticChecks;
        set => _updates.SetAutomaticChecks(value); // Changed → Refresh raises the notification.
    }

    /// <summary>The checked release page that Get update opens (UC02), or null when nothing is on offer.</summary>
    public Uri? ReleasePage => IsAvailable ? _updates.State.Latest?.Page : null;

    public string BannerDescription => $"{AvailableText}. Get update opens the release page in your browser.";

    [RelayCommand(AllowConcurrentExecutions = false)]
    private async Task CheckNowAsync()
    {
        _openFailed = false;
        var outcome = await _updates.CheckNowAsync();
        _manualCheckFailed = outcome == UpdateCheckOutcome.Failed;
        Refresh();
    }

    [RelayCommand]
    private void Dismiss() => _updates.Dismiss();

    /// <summary>The browser could not be opened; the page says so instead of failing silently.</summary>
    public void ReportOpenFailed()
    {
        _openFailed = true;
        Refresh();
    }

    private void Refresh()
    {
        var state = _updates.State;
        var installed = _updates.Installed;
        if (_updates.IsChecking) _manualCheckFailed = _openFailed = false; // A new check replaces an old error.
        VersionText = installed is { } version
            ? $"You have Duewise {version}."
            : $"Development build ({_updates.InstalledText}). Automatic checks are off for this build.";
        IsAvailable = state.IsUpdateAvailable(installed);
        AvailableText = IsAvailable ? $"Duewise {state.Latest!.Version} is available" : "";
        ShowsBanner = state.ShowsBanner(installed);
        IsChecking = _updates.IsChecking;
        OnPropertyChanged(nameof(AutomaticChecks));
        StatusText = Status();
        OnPropertyChanged(nameof(ReleasePage));
        OnPropertyChanged(nameof(BannerDescription));

        string Status()
        {
            if (IsChecking) return "Checking for updates…";
            if (_openFailed) return "Couldn't open the release page. Try again, or open GitHub in your browser.";
            if (_manualCheckFailed) return "Couldn't check for updates. Try again later.";
            if (IsAvailable) return $"{AvailableText}.";
            if (state.Latest is { } latest && state.LastSuccessUtc is { } checkedAt)
            {
                var manila = TimeZoneInfo.ConvertTime(checkedAt, ManilaCalendar.Zone);
                var when = manila.ToString("dd MMM yyyy, HH:mm", CultureInfo.InvariantCulture) + " Manila";
                return installed is null
                    ? $"The latest release is Duewise {latest.Version}. Last checked {when}."
                    : $"Up to date. Last checked {when}.";
            }
            return state.AutomaticChecks && installed is not null ? "Not checked yet." : "Not checked yet. Tap Check now to check.";
        }
    }
}
