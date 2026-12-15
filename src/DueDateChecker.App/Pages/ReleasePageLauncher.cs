using DueDateChecker.App.ViewModels;

namespace DueDateChecker.App.Pages;

/// <summary>specs/update-check UC02: Get update on Settings and on the Dues banner opens the checked release page.</summary>
internal static class ReleasePageLauncher
{
    public static async Task OpenAsync(UpdateViewModel updates)
    {
        // ReleasePage was checked (https, github.com, this repository's releases) when it was read.
        if (updates.ReleasePage is not { } page) return;
        try
        {
            if (!await Launcher.Default.OpenAsync(page)) updates.ReportOpenFailed();
        }
        catch (Exception)
        {
            updates.ReportOpenFailed();
        }
    }
}
