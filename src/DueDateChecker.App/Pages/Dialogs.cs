namespace DueDateChecker.App.Pages;

/// <summary>
/// UX51 (decided 2026-12-15, option A): a confirmation whose accept button can be destructive (Delete,
/// Discard). On Android it is the same themed Material dialog MAUI shows, with the accept button in the
/// destructive colour; anywhere else it falls back to <see cref="Page.DisplayAlertAsync(string, string, string, string)"/>.
/// Back, a tap outside and Cancel all answer false.
/// </summary>
public static class Dialogs
{
    public static Task<bool> ConfirmAsync(Page page, string title, string message, string accept, string cancel, bool destructive)
    {
#if ANDROID
        if (destructive && Platform.CurrentActivity is { } activity)
            return ConfirmDestructiveAsync(activity, title, message, accept, cancel);
#endif
        return page.DisplayAlertAsync(title, message, accept, cancel);
    }

#if ANDROID
    private static Task<bool> ConfirmDestructiveAsync(Android.App.Activity activity, string title, string message, string accept, string cancel)
    {
        var answer = new TaskCompletionSource<bool>();
        var dialog = new Google.Android.Material.Dialog.MaterialAlertDialogBuilder(activity)
            .SetTitle(title)!
            .SetMessage(message)!
            .SetPositiveButton(accept, (_, _) => answer.TrySetResult(true))!
            .SetNegativeButton(cancel, (_, _) => answer.TrySetResult(false))!
            .SetOnDismissListener(new DismissListener(() => answer.TrySetResult(false)))!
            .Create();
        dialog.Show();
        var color = activity.Resources?.GetColor(Resource.Color.duewiseDestructive, activity.Theme);
        if (color is { } destructive)
            dialog.GetButton((int)Android.Content.DialogButtonType.Positive)?.SetTextColor(destructive);
        return answer.Task;
    }

    private sealed class DismissListener(Action dismissed) : Java.Lang.Object, Android.Content.IDialogInterfaceOnDismissListener
    {
        public void OnDismiss(Android.Content.IDialogInterface? dialog) => dismissed();
    }
#endif
}
