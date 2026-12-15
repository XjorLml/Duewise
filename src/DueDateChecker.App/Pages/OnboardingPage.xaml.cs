using DueDateChecker.App.ViewModels;

namespace DueDateChecker.App.Pages;

/// <summary>specs/f06-onboarding: the window's first page on a fresh install. App swaps in the Shell on <see cref="Finished"/>.</summary>
public partial class OnboardingPage : ContentPage
{
    private readonly OnboardingViewModel _viewModel;

    public OnboardingPage(OnboardingViewModel viewModel)
    {
        InitializeComponent();
        BindingContext = _viewModel = viewModel;
        PageLayout.Connect(this, PageContent, Footer, header: TopBar);
        viewModel.Finished += (_, _) => Finished?.Invoke(this, EventArgs.Empty);
        // OB08: TalkBack lands on the new step's heading instead of staying on the button just pressed.
        viewModel.PropertyChanged += (_, e) =>
        {
            if (e.PropertyName == nameof(OnboardingViewModel.Index)) Heading.SetSemanticFocus();
        };
    }

    public event EventHandler? Finished;

    // OB03: system Back steps back through the introduction; on the first step it leaves the app as usual.
    protected override bool OnBackButtonPressed()
    {
        if (!_viewModel.CanGoBack) return base.OnBackButtonPressed();
        _viewModel.BackCommand.Execute(null);
        return true;
    }

    // Swiping moves between steps but never finishes: Get started stays an explicit tap.
    private void OnSwipedLeft(object? sender, SwipedEventArgs e)
    {
        if (!_viewModel.IsLast) _viewModel.NextCommand.Execute(null);
    }

    private void OnSwipedRight(object? sender, SwipedEventArgs e) => _viewModel.BackCommand.Execute(null);
}
