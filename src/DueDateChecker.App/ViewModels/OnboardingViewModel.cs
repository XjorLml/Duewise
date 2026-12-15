using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using DueDateChecker.App.Services;

namespace DueDateChecker.App.ViewModels;

/// <param name="Image">The step's hero illustration in Resources/Images: a 4:3 picture on the light `hero` fill,
/// cut from the user's Gemini mockups (specs/f06-onboarding, OD9).</param>
public sealed record OnboardingStep(string Title, string Body, string Image);

/// <param name="IsCurrent">The step on screen; drawn wider as well as darker, so colour is not the only cue.</param>
public sealed record OnboardingDot(bool IsCurrent);

/// <summary>
/// specs/f06-onboarding: the four-step first-run introduction (DESIGN §8 Onboarding 1–4, adapted to shipped
/// behavior). Copy describes only what the app does today (OB07); nothing here requests a permission (OB04).
/// </summary>
public partial class OnboardingViewModel : ObservableObject
{
    public static IReadOnlyList<OnboardingStep> Steps { get; } =
    [
        new("Every due date in one place",
            "Bills, subscriptions and tasks, each with its date and amount. Saved on this phone, with no account to create.",
            "onboarding_step_1.png"),
        new("Add a due in a few taps",
            "Tap + in the bar, then enter a title, amount and date. Pick a category, and let bills that come back repeat on their own.",
            "onboarding_step_2.png"),
        new("Reminders when you want them",
            "Reminders start off. Turn them on in Settings for a nudge the day before and on the due date. Android may deliver them a little late.",
            "onboarding_step_3.png"),
        new("See what's due and what's paid",
            "Today shows what you owe before your next payday, and Calendar shows each day's dues. Mark a due paid once you've paid it.",
            "onboarding_step_4.png"),
    ];

    private readonly OnboardingState _state;
    private bool _finished;

    public OnboardingViewModel(OnboardingState state) => _state = state;

    /// <summary>Raised once, after Skip or Get started; the app then shows its start tab.</summary>
    public event EventHandler? Finished;

    public int Index { get; private set; }
    public OnboardingStep Step => Steps[Index];
    public string Title => Step.Title;
    public string Body => Step.Body;
    public string HeroImage => Step.Image;
    public bool CanGoBack => Index > 0;
    /// <summary>Back and Next share the row in equal halves; alone on step 1, Next spans it (as in the mockups).</summary>
    public int NextColumn => CanGoBack ? 1 : 0;
    public int NextColumnSpan => CanGoBack ? 1 : 2;
    public bool IsLast => Index == Steps.Count - 1;
    /// <summary>Skip is offered until the last step, which has only Get started (DESIGN Onboarding 4).</summary>
    public bool CanSkip => !IsLast;
    public string NextText => IsLast ? "Get started" : "Next";
    public string NextHint => IsLast ? "Opens your dues" : "Shows the next step";
    public string StepText => $"Step {Index + 1} of {Steps.Count}";
    public IReadOnlyList<OnboardingDot> Dots => Steps.Select((_, i) => new OnboardingDot(i == Index)).ToArray();

    [RelayCommand]
    private void Next()
    {
        if (IsLast) { Finish(); return; }
        Show(Index + 1);
    }

    [RelayCommand]
    private void Back()
    {
        if (CanGoBack) Show(Index - 1);
    }

    [RelayCommand]
    private void Skip() => Finish();

    private void Show(int index)
    {
        if (_finished || index == Index) return;
        Index = index;
        foreach (var name in new[] { nameof(Index), nameof(Step), nameof(Title), nameof(Body), nameof(HeroImage),
                     nameof(CanGoBack), nameof(NextColumn), nameof(NextColumnSpan), nameof(IsLast), nameof(CanSkip), nameof(NextText), nameof(NextHint), nameof(StepText), nameof(Dots) })
            OnPropertyChanged(name);
    }

    private void Finish()
    {
        if (_finished) return;
        _finished = true;
        _state.MarkSeen();
        Finished?.Invoke(this, EventArgs.Empty);
    }
}
