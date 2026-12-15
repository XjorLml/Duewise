namespace DueDateChecker.App.Services;

public interface IOnboardingStorage
{
    string? Read();
    void Write(string value);
}

/// <summary>
/// specs/f06-onboarding (OB01, OB05, OB06): whether the first-run introduction shows. A fresh install stores
/// <see cref="Pending"/> until Skip or Get started stores <see cref="Seen"/>, so leaving midway shows it again.
/// An install that already had a dues database (an upgrade) is marked seen and never shown it. Storage
/// failures never block the app: unreadable means not shown.
/// </summary>
/// <param name="existingInstall">The dues database file existed before this process opened it.</param>
public sealed class OnboardingState(IOnboardingStorage storage, bool existingInstall)
{
    public const string Pending = "pending";
    public const string Seen = "seen";

    /// <summary>Called once per window at startup.</summary>
    public bool ShouldShow()
    {
        string? stored;
        try { stored = storage.Read(); }
        catch (Exception) { return false; }
        if (stored == Seen) return false;
        if (stored == Pending) return true;
        // Missing or unrecognized value: decide from the install, once.
        if (existingInstall) { TryWrite(Seen); return false; }
        TryWrite(Pending);
        return true;
    }

    /// <summary>Skip or Get started. A failed write still lets the user in; the introduction then shows again next launch.</summary>
    public bool MarkSeen() => TryWrite(Seen);

    private bool TryWrite(string value)
    {
        try { storage.Write(value); return true; }
        catch (Exception) { return false; }
    }
}
