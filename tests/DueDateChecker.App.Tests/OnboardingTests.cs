using DueDateChecker.App.Services;
using DueDateChecker.App.ViewModels;

namespace DueDateChecker.App.Tests;

/// <summary>specs/f06-onboarding OB01–OB07: first-run state and the four-step flow, without MAUI.</summary>
public class OnboardingTests
{
    private sealed class FakeStorage(string? value = null) : IOnboardingStorage
    {
        public string? Value { get; private set; } = value;
        public bool FailRead { get; init; }
        public bool FailWrite { get; init; }
        public int Writes { get; private set; }
        public string? Read() => FailRead ? throw new IOException("unreadable") : Value;
        public void Write(string value)
        {
            if (FailWrite) throw new IOException("full");
            Writes++;
            Value = value;
        }
    }

    [Fact]
    public void Fresh_install_shows_and_records_pending()
    {
        var storage = new FakeStorage();
        Assert.True(new OnboardingState(storage, existingInstall: false).ShouldShow());
        Assert.Equal(OnboardingState.Pending, storage.Value);
    }

    [Fact]
    public void Leaving_midway_shows_it_again_even_after_the_database_was_created()
    {
        // OB05: the first launch created dues.db, but the introduction was not finished.
        var storage = new FakeStorage(OnboardingState.Pending);
        Assert.True(new OnboardingState(storage, existingInstall: true).ShouldShow());
    }

    [Fact]
    public void Upgrade_with_existing_database_is_never_shown_and_is_marked_seen()
    {
        // OB06: existing users keep their dues and go straight to the app.
        var storage = new FakeStorage();
        Assert.False(new OnboardingState(storage, existingInstall: true).ShouldShow());
        Assert.Equal(OnboardingState.Seen, storage.Value);
    }

    [Fact]
    public void Seen_is_never_shown_again()
    {
        var storage = new FakeStorage(OnboardingState.Seen);
        Assert.False(new OnboardingState(storage, existingInstall: false).ShouldShow());
        Assert.Equal(0, storage.Writes);
    }

    [Fact]
    public void Unreadable_storage_never_blocks_the_app()
    {
        Assert.False(new OnboardingState(new FakeStorage { FailRead = true }, existingInstall: false).ShouldShow());
    }

    [Fact]
    public void Failed_write_on_fresh_install_still_shows()
    {
        Assert.True(new OnboardingState(new FakeStorage { FailWrite = true }, existingInstall: false).ShouldShow());
    }

    [Fact]
    public void Unrecognized_value_is_decided_like_a_missing_one()
    {
        var upgrade = new FakeStorage("garbage");
        Assert.False(new OnboardingState(upgrade, existingInstall: true).ShouldShow());
        var fresh = new FakeStorage("garbage");
        Assert.True(new OnboardingState(fresh, existingInstall: false).ShouldShow());
    }

    private static (OnboardingViewModel ViewModel, FakeStorage Storage) Start()
    {
        var storage = new FakeStorage(OnboardingState.Pending);
        return (new OnboardingViewModel(new OnboardingState(storage, existingInstall: false)), storage);
    }

    [Fact]
    public void Starts_on_step_one_of_four_with_skip_and_no_back()
    {
        var (vm, _) = Start();
        Assert.Equal(4, OnboardingViewModel.Steps.Count);
        Assert.Equal(0, vm.Index);
        Assert.Equal("Step 1 of 4", vm.StepText);
        Assert.False(vm.CanGoBack);
        Assert.True(vm.CanSkip);
        Assert.Equal("Next", vm.NextText);
        Assert.Equal([true, false, false, false], vm.Dots.Select(d => d.IsCurrent));
        Assert.Equal((0, 2), (vm.NextColumn, vm.NextColumnSpan)); // Next alone spans the row
    }

    [Fact]
    public void Every_step_names_a_hero_image_that_ships_with_the_app()
    {
        var images = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../../src/DueDateChecker.App/Resources/Images"));
        Assert.Equal(["onboarding_step_1.png", "onboarding_step_2.png", "onboarding_step_3.png", "onboarding_step_4.png"],
            OnboardingViewModel.Steps.Select(s => s.Image));
        Assert.All(OnboardingViewModel.Steps, s => Assert.True(File.Exists(Path.Combine(images, s.Image)), s.Image));
    }

    [Fact]
    public void Next_and_back_move_one_step_and_raise_changes()
    {
        var (vm, _) = Start();
        var changed = new List<string?>();
        vm.PropertyChanged += (_, e) => changed.Add(e.PropertyName);

        vm.NextCommand.Execute(null);
        Assert.Equal(1, vm.Index);
        Assert.True(vm.CanGoBack);
        Assert.Contains(nameof(vm.Title), changed);
        Assert.Contains(nameof(vm.Dots), changed);
        Assert.Contains(nameof(vm.HeroImage), changed);
        Assert.Equal("onboarding_step_2.png", vm.HeroImage);
        Assert.Equal((1, 1), (vm.NextColumn, vm.NextColumnSpan)); // Back and Next share the row

        vm.BackCommand.Execute(null);
        Assert.Equal(0, vm.Index);
        vm.BackCommand.Execute(null);
        Assert.Equal(0, vm.Index);
    }

    [Fact]
    public void Last_step_offers_get_started_without_skip()
    {
        var (vm, storage) = Start();
        for (var i = 0; i < 3; i++) vm.NextCommand.Execute(null);
        Assert.True(vm.IsLast);
        Assert.False(vm.CanSkip);
        Assert.Equal("Get started", vm.NextText);
        Assert.Equal("Step 4 of 4", vm.StepText);
        Assert.Equal(OnboardingState.Pending, storage.Value);
    }

    [Fact]
    public void Get_started_marks_seen_and_finishes_once()
    {
        var (vm, storage) = Start();
        var finished = 0;
        vm.Finished += (_, _) => finished++;
        for (var i = 0; i < 3; i++) vm.NextCommand.Execute(null);

        vm.NextCommand.Execute(null);
        vm.NextCommand.Execute(null);
        vm.SkipCommand.Execute(null);

        Assert.Equal(1, finished);
        Assert.Equal(OnboardingState.Seen, storage.Value);
    }

    [Fact]
    public void Skip_marks_seen_and_finishes_from_any_step()
    {
        var (vm, storage) = Start();
        var finished = 0;
        vm.Finished += (_, _) => finished++;
        vm.NextCommand.Execute(null);

        vm.SkipCommand.Execute(null);

        Assert.Equal(1, finished);
        Assert.Equal(OnboardingState.Seen, storage.Value);
    }

    [Fact]
    public void Failed_seen_write_still_lets_the_user_in()
    {
        var vm = new OnboardingViewModel(new OnboardingState(new FakeStorage { FailWrite = true }, existingInstall: false));
        var finished = false;
        vm.Finished += (_, _) => finished = true;
        vm.SkipCommand.Execute(null);
        Assert.True(finished);
    }

    [Fact]
    public void Reminder_step_says_reminders_start_off_and_are_turned_on_in_settings()
    {
        // OB07 with PRD F05: no promise of reminders the user has not turned on, and no exact delivery claim.
        var reminders = OnboardingViewModel.Steps[2].Body;
        Assert.Contains("start off", reminders);
        Assert.Contains("Settings", reminders);
        Assert.DoesNotContain(OnboardingViewModel.Steps, step => step.Title.Contains("Never", StringComparison.OrdinalIgnoreCase));
    }
}
