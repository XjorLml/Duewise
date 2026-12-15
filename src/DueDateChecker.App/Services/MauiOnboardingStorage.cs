namespace DueDateChecker.App.Services;

/// <summary>specs/f06-onboarding: the first-run flag in MAUI Preferences, under its own key apart from F04 preferences.</summary>
public sealed class MauiOnboardingStorage : IOnboardingStorage
{
    private const string Key = "duewise.onboarding";
    public string? Read() => Preferences.Default.ContainsKey(Key) ? Preferences.Default.Get(Key, "") : null;
    public void Write(string value) => Preferences.Default.Set(Key, value);
}
