using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using DueDateChecker.App.Services;

namespace DueDateChecker.App.ViewModels;

public partial class SettingsViewModel(AppPreferencesService preferences, ReminderCoordinator? reminders = null) : ObservableObject
{
    private bool _hasDraft;
    public IReadOnlyList<string> Themes { get; } = Array.AsReadOnly(new[] { "System", "Light", "Dark" });
    public IReadOnlyList<string> WeekStarts { get; } = Array.AsReadOnly(new[] { "Monday", "Sunday" });
    [ObservableProperty] [NotifyPropertyChangedFor(nameof(HasChanges))] private int _selectedThemeIndex;
    [ObservableProperty] [NotifyPropertyChangedFor(nameof(HasChanges))] private int _selectedWeekStartIndex;
    /// <summary>UX33 (2026-11-16): the two paydays the Dashboard totals up to; 15 and 30 by default.</summary>
    public IReadOnlyList<int> PaydayOptions { get; } = Array.AsReadOnly(Enumerable.Range(1, 31).ToArray());
    [ObservableProperty] [NotifyPropertyChangedFor(nameof(HasChanges))] private int? _firstPayday = 15;
    [ObservableProperty] [NotifyPropertyChangedFor(nameof(HasChanges))] private int? _secondPayday = 30;
    [ObservableProperty] private string _message = "";
    [ObservableProperty] [NotifyPropertyChangedFor(nameof(HasChanges))] private bool _hasLoadError;

    /// <summary>UX52 (decided 2026-12-15, option A): Save is enabled, and "Unsaved changes" shows, only while the
    /// draft differs from the applied preferences. After a failed load Save stays enabled, because saving is how
    /// the user replaces unreadable preferences (PRD F04). Paydays compare as a pair, in either order.</summary>
    public bool HasChanges
    {
        get
        {
            if (HasLoadError) return true;
            var current = preferences.Current;
            return SelectedThemeIndex != (int)current.Theme || SelectedWeekStartIndex != (int)current.WeekStart
                || FirstPayday is not { } a || SecondPayday is not { } b
                || Math.Min(a, b) != current.PaydayFirst || Math.Max(a, b) != current.PaydaySecond;
        }
    }
    /// <summary>Read-only summary of the saved F05 reminder settings for the Reminders row (PRD F04).</summary>
    [ObservableProperty] private string _reminderSummary = "Open due-date reminders";

    [RelayCommand]
    private void Load()
    {
        var loaded = preferences.Load();
        if (!_hasDraft)
        {
            SelectedThemeIndex = (int)preferences.Current.Theme;
            SelectedWeekStartIndex = (int)preferences.Current.WeekStart;
            FirstPayday = preferences.Current.PaydayFirst;
            SecondPayday = preferences.Current.PaydaySecond;
            _hasDraft = true;
        }
        Message = loaded ? "" : preferences.Error;
        HasLoadError = !loaded;
        OnPropertyChanged(nameof(HasChanges));
    }

    [RelayCommand]
    private void Save()
    {
        if (SelectedThemeIndex < 0 || SelectedThemeIndex >= Themes.Count ||
            SelectedWeekStartIndex < 0 || SelectedWeekStartIndex >= WeekStarts.Count)
        {
            Message = "Choose an appearance and a week start before saving.";
            return;
        }
        // PD01: two different paydays, stored earlier first.
        if (FirstPayday is not { } a || SecondPayday is not { } b || a == b || !AppPreferences.ValidPaydays(Math.Min(a, b), Math.Max(a, b)))
        {
            Message = "Choose two different paydays.";
            return;
        }
        var value = new AppPreferences((ThemePreference)SelectedThemeIndex, (WeekStartPreference)SelectedWeekStartIndex,
            Math.Min(a, b), Math.Max(a, b));
        Message = preferences.Save(value) ? "Preferences saved." : preferences.Error;
        OnPropertyChanged(nameof(HasChanges));
    }

    /// <summary>Reads the saved reminder state for display only. A failure leaves the generic label,
    /// because the row is navigation into Reminders, which reports its own errors.</summary>
    public async Task RefreshReminderSummaryAsync()
    {
        if (reminders is null) return;
        try
        {
            ReminderSummary = ReminderSummaryText.For(await reminders.ReadSettingsAsync());
        }
        catch (Exception)
        {
            ReminderSummary = "Open due-date reminders";
        }
    }

    public void ReportNavigationError() => Message = "Couldn't open Reminders. Try again.";
}
