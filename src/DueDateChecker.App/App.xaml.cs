using Microsoft.Extensions.DependencyInjection;

namespace DueDateChecker.App;

public partial class App : Application
{
	private readonly IServiceProvider _services;

	public App(IServiceProvider services)
	{
		InitializeComponent();
		_services = services;
		var preferences = services.GetRequiredService<Services.AppPreferencesService>();
		preferences.Load(); // Invalid/unavailable preferences never block local CRUD.
		ApplyTheme();
		preferences.Changed += (_, _) => ApplyTheme();

		void ApplyTheme() => UserAppTheme = preferences.Current.Theme switch
		{
			Services.ThemePreference.Light => AppTheme.Light,
			Services.ThemePreference.Dark => AppTheme.Dark,
			_ => AppTheme.Unspecified
		};
	}

	protected override Window CreateWindow(IActivationState? activationState)
	{
		// Pages resolve StaticResource values while being constructed. App resources
		// must exist before DI constructs Shell and its injected list page.
		var shell = _services.GetRequiredService<AppShell>();
		// specs/f06-onboarding: a fresh install shows the introduction first; Skip or Get started puts the Shell
		// (Dues, the start tab) in its place. Shell-only work below waits until the Shell is the window's page.
		Page firstPage = shell;
		Window window = null!; // assigned below, before any handler can run
		if (_services.GetRequiredService<Services.OnboardingState>().ShouldShow())
		{
			var onboarding = _services.GetRequiredService<Pages.OnboardingPage>();
			onboarding.Finished += (_, _) => window.Page = shell;
			firstPage = onboarding;
		}
		window = new Window(firstPage);
		var reminders = _services.GetRequiredService<Services.ReminderCoordinator>();
        var taps = _services.GetRequiredService<Services.ReminderTapRouter>();
        // specs/update-check UC06: after the reminder work, without waiting; it checks at most once a day and never throws.
        var updates = _services.GetRequiredService<Services.UpdateCheckService>();
        window.Created += async (_, _) => { await reminders.ReconcileAsync(); if (window.Page == shell) await taps.TryOpenAsync(shell); _ = updates.CheckAutomaticallyAsync(); };
        window.Resumed += async (_, _) =>
        {
            await reminders.ReconcileAsync();
            if (window.Page == shell) { await shell.RefreshCurrentPageAsync(); await taps.TryOpenAsync(shell); }
            _ = updates.CheckAutomaticallyAsync();
        };
		return window;
	}
}
