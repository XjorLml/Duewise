using DueDateChecker.App.ViewModels;

namespace DueDateChecker.App.Pages;

public partial class SettingsPage : ContentPage
{
    private readonly SettingsViewModel _viewModel;
    private readonly DataTransferViewModel _data;
    private readonly UpdateViewModel _updates;
    private bool _navigating;

    public SettingsPage(SettingsViewModel viewModel, DataTransferViewModel data, UpdateViewModel updates)
    {
        InitializeComponent();
        BindingContext = _viewModel = viewModel;
        DataCard.BindingContext = _data = data;
        UpdatesCard.BindingContext = _updates = updates;
        PageLayout.Connect(this, PageContent, SaveBar, heading: Heading, underBar: true);
        Appearing += async (_, _) =>
        {
            Refresh();
            _data.RefreshLastExport();
            if (ScrollToDataOnAppear) await ScrollToDataAsync();
            await _viewModel.RefreshReminderSummaryAsync();
        };
    }

    /// <summary>UX21: set by the Dashboard's "Save a copy" so the next appearance shows Your data.</summary>
    public static bool ScrollToDataOnAppear { get; set; }

    public async Task ScrollToDataAsync()
    {
        ScrollToDataOnAppear = false;
        try { await Scroller.ScrollToAsync(DataCard, ScrollToPosition.Start, Motion.Enabled); }
        catch (Exception) { } // the page stays usable where it is
    }

    public void Refresh() => _viewModel.LoadCommand.Execute(null);

    private async void OnExportClicked(object? sender, EventArgs e)
    {
        if (!_data.CanAct) return;
        await _data.ExportCommand.ExecuteAsync(null);
        AnnounceDataMessage();
    }

    // UX05: pick and check the file first, then ask, then write. Cancel or a failed dialog writes nothing.
    private async void OnImportClicked(object? sender, EventArgs e)
    {
        if (!_data.CanAct) return;
        await _data.ChooseImportFileCommand.ExecuteAsync(null);
        if (_data.HasPendingImport)
        {
            bool confirmed;
            try
            {
                confirmed = await DisplayAlertAsync("Import dues?", _data.ImportConfirmationMessage, "Import", "Cancel");
            }
            catch (Exception)
            {
                confirmed = false;
            }
            await _data.ImportCommand.ExecuteAsync(confirmed);
        }
        AnnounceDataMessage();
    }

    // specs/update-check UC02: only the checked release page is opened.
    private async void OnGetUpdateClicked(object? sender, EventArgs e) => await ReleasePageLauncher.OpenAsync(_updates);

    // The result appears in the card silently, so screen-reader users hear it.
    private void AnnounceDataMessage()
    {
        if (!string.IsNullOrEmpty(_data.Message)) SemanticScreenReader.Default.Announce(_data.Message);
    }

    // The header bell and the Reminders row (UX37) both open reminder settings.
    private async void OnRemindersClicked(object? sender, EventArgs e)
    {
        if (_navigating) return;
        _navigating = true;
        try { await Shell.Current.GoToAsync(nameof(ReminderSettingsPage)); }
        catch (Exception) { _viewModel.ReportNavigationError(); }
        finally { _navigating = false; }
    }
}
