using DueDateChecker.App.Services;
using DueDateChecker.App.ViewModels;
using Microsoft.Extensions.DependencyInjection;

namespace DueDateChecker.App.Pages;

public partial class RootHeader : ContentView
{
    private static bool _opening;
    private Page? _page;

    public RootHeader()
    {
        InitializeComponent();
        // UX17: refresh the bell whenever its root page appears (including after a Reminders visit).
        Loaded += (_, _) => Attach();
        Unloaded += (_, _) => Detach();
    }

    /// <summary>Raised instead of navigating when a page needs its own guard (for example, an unopened database).</summary>
    public event EventHandler? RemindersClicked;

    private void Attach()
    {
        Detach();
        Element? parent = Parent;
        while (parent is not null and not Page) parent = parent.Parent;
        _page = parent as Page;
        if (_page is not null) _page.Appearing += OnPageAppearing;
        _ = RefreshAsync();
    }

    private void Detach()
    {
        if (_page is not null) _page.Appearing -= OnPageAppearing;
        _page = null;
    }

    private async void OnPageAppearing(object? sender, EventArgs e) => await RefreshAsync();

    /// <summary>Reads the saved reminder settings for display only. A failure keeps the plain bell and name.</summary>
    public async Task RefreshAsync()
    {
        if (IPlatformApplication.Current?.Services.GetService<ReminderCoordinator>() is not { } reminders) return;
        try
        {
            var settings = await reminders.ReadSettingsAsync();
            Bell.Kind = ReminderSummaryText.GlyphFor(settings);
            if (settings.Enabled)
                Bell.SetAppThemeColor(Glyph.ColorProperty, Theme.Color("TextLight"), Theme.Color("TextDark"));
            else
                Bell.SetAppThemeColor(Glyph.ColorProperty, Theme.Color("DueSoonLight"), Theme.Color("DueSoonDark"));
            SemanticProperties.SetDescription(BellButton, ReminderSummaryText.Spoken(settings));
        }
        catch (Exception)
        {
            Bell.Kind = "bell";
            SemanticProperties.SetDescription(BellButton, "Reminders");
        }
    }

    private async void OnRemindersClicked(object? sender, EventArgs e)
    {
        if (RemindersClicked is not null) { RemindersClicked(this, EventArgs.Empty); return; }
        if (_opening) return;
        _opening = true;
        try { await Shell.Current.GoToAsync(nameof(ReminderSettingsPage)); }
        catch (Exception) { } // the page on screen stays usable; a second tap retries
        finally { _opening = false; }
    }
}
