using DueDateChecker.App.Services;
using DueDateChecker.App.ViewModels;
using DueDateChecker.Core.Data;
using DueDateChecker.Core.Domain;

namespace DueDateChecker.App.Tests;

/// <summary>The recommended options decided on 2026-12-15 (specs/ux-improvements-2 UX17, UX21, UX23;
/// specs/ux-improvements-4 UX41, UX46, UX49, UX51, UX52), checked at the ViewModel boundary.</summary>
public sealed class RecommendedOptionsTests : IDisposable
{
    private static readonly DateOnly Today = new(2026, 11, 5);
    // 01:00 UTC is 09:00 in Asia/Manila on the same date.
    private static readonly DateTimeOffset Now = new(2026, 11, 5, 1, 0, 0, TimeSpan.Zero);
    private readonly string _directory = Path.Combine(Path.GetTempPath(), $"recommended-{Guid.NewGuid():N}");
    private readonly string _path;
    private readonly SqliteDueRepository _repository;
    private readonly DatabaseDispatcher _database;

    public RecommendedOptionsTests()
    {
        Directory.CreateDirectory(_directory);
        _path = Path.Combine(_directory, "dues.db");
        new DatabaseInitializer(_path).Initialize();
        _repository = new SqliteDueRepository(_path);
        _database = new DatabaseDispatcher(new DatabaseInitializer(_path));
    }

    public void Dispose()
    {
        TestDatabase.ClearPool(_path);
        Directory.Delete(_directory, recursive: true);
    }

    private static Due NewDue(string title, int offset, long? centavos = 100_000, bool paid = false) =>
        Due.Create(title, centavos is { } c ? Money.FromCentavos(c) : null, Today.AddDays(offset), Now, null,
            centavos is null ? DueCategory.Task : DueCategory.Bill) with { IsPaid = paid };

    // ---- UX23: how late an overdue due is ----

    [Theory]
    [InlineData(-1, "1 day late")]
    [InlineData(-4, "4 days late")]
    [InlineData(-40, "40 days late")]
    public void An_overdue_row_says_how_many_Manila_days_late_it_is(int offset, string expected)
    {
        var item = DueListItem.Create(NewDue("Water", offset), Today);

        Assert.Equal(DueStatus.Overdue, item.Status);
        Assert.Equal(expected, item.DaysLateText);
        Assert.True(item.IsLate);
        Assert.Equal($"{item.MetaText} · {expected}", item.LineText);
        Assert.Contains($"Overdue, {expected}, due", item.AccessibilityText);
        Assert.Equal("Overdue", item.StatusText); // the badge keeps the word
    }

    [Theory]
    [InlineData(0, false)]   // due today
    [InlineData(3, false)]   // upcoming
    [InlineData(-3, true)]   // paid, though dated earlier
    public void Other_statuses_add_nothing(int offset, bool paid)
    {
        var item = DueListItem.Create(NewDue("Rent", offset, paid: paid), Today);

        Assert.Equal("", item.DaysLateText);
        Assert.False(item.IsLate);
        Assert.Equal(item.MetaText, item.LineText);
        Assert.DoesNotContain("late", item.AccessibilityText);
    }

    [Fact]
    public void Days_late_turns_over_at_Manila_midnight()
    {
        var due = NewDue("Water", -1);
        // 15:59 UTC on 05 Nov is 23:59 in Manila: still 1 day late. 16:00 UTC is 00:00 on 06 Nov: 2 days.
        Assert.Equal("1 day late", DueListItem.Create(due, ManilaCalendar.Today(new FixedClock(new(2026, 11, 5, 15, 59, 0, TimeSpan.Zero)))).DaysLateText);
        Assert.Equal("2 days late", DueListItem.Create(due, ManilaCalendar.Today(new FixedClock(new(2026, 11, 5, 16, 0, 0, TimeSpan.Zero)))).DaysLateText);
    }

    [Fact]
    public async Task Dashboard_and_Calendar_rows_carry_the_days_late_line()
    {
        await _repository.AddAsync(NewDue("Water", -2));
        var dashboard = new DashboardViewModel(_database, _repository, new FixedClock(Now));
        await dashboard.LoadCommand.ExecuteAsync(null);

        var row = Assert.Single(dashboard.Attention);
        Assert.EndsWith("· 2 days late", row.LineText);
        Assert.Contains("Overdue, 2 days late", row.AccessibilityText);
    }

    // ---- UX41: overdue leads the Dashboard ----

    [Fact]
    public async Task Overdue_dues_lead_with_their_count_and_known_total()
    {
        await _repository.AddAsync(NewDue("Water", -2, 100_000));
        await _repository.AddAsync(NewDue("Card", -1, 134_900));
        await _repository.AddAsync(NewDue("Renew ID", -1, centavos: null)); // no amount: counted, adds nothing
        await _repository.AddAsync(NewDue("Rent", 3, 500_000));
        var vm = new DashboardViewModel(_database, _repository, new FixedClock(Now));
        await vm.LoadCommand.ExecuteAsync(null);

        Assert.True(vm.HasOverdue);
        Assert.Equal("3 overdue · ₱2,349.00", vm.OverdueLeadText);
        Assert.Equal("3 overdue, ₱2,349.00. Shows overdue dues", vm.OverdueLeadDescription);
    }

    [Fact]
    public async Task Without_overdue_dues_the_lead_row_hides_and_without_amounts_it_shows_only_the_count()
    {
        await _repository.AddAsync(NewDue("Rent", 3));
        var vm = new DashboardViewModel(_database, _repository, new FixedClock(Now));
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.False(vm.HasOverdue);

        await _repository.AddAsync(NewDue("Renew ID", -1, centavos: null));
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.True(vm.HasOverdue);
        Assert.Equal("1 overdue", vm.OverdueLeadText);
    }

    // ---- UX21: the monthly copy suggestion (PRD UX05) ----

    [Fact]
    public void Suggestion_needs_a_due_and_shows_when_never_exported()
    {
        Assert.False(BackupRules.ShouldSuggest(new(), activeCount: 0, newestChangeUtc: null, Now));
        Assert.True(BackupRules.ShouldSuggest(new(), activeCount: 1, newestChangeUtc: Now, Now));
    }

    [Fact]
    public void Suggestion_waits_more_than_30_days_after_an_export_and_needs_a_change_since()
    {
        var exported = Now.AddDays(-30);
        var changed = exported.AddHours(1);
        Assert.False(BackupRules.ShouldSuggest(new(exported), 1, changed, Now));                       // exactly 30 days
        Assert.True(BackupRules.ShouldSuggest(new(exported), 1, changed, Now.AddSeconds(1)));           // just over
        Assert.False(BackupRules.ShouldSuggest(new(exported), 1, exported, Now.AddDays(5)));            // nothing changed since
        Assert.False(BackupRules.ShouldSuggest(new(exported), 1, null, Now.AddDays(5)));
    }

    [Fact]
    public void Closing_the_suggestion_hides_it_for_30_days()
    {
        var state = new BackupState(DismissedUtc: Now);
        Assert.False(BackupRules.ShouldSuggest(state, 1, Now, Now.AddDays(30).AddSeconds(-1)));
        Assert.True(BackupRules.ShouldSuggest(state, 1, Now, Now.AddDays(30)));
    }

    [Fact]
    public async Task Dashboard_shows_the_suggestion_and_closing_it_is_stored()
    {
        await _repository.AddAsync(NewDue("Rent", 3));
        var backups = new MemoryBackupStateStorage();
        var vm = new DashboardViewModel(_database, _repository, new FixedClock(Now), backups: backups);
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.True(vm.ShowBackupSuggestion);

        vm.DismissBackupSuggestionCommand.Execute(null);

        Assert.False(vm.ShowBackupSuggestion);
        Assert.Equal(Now, backups.Read().DismissedUtc);
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.False(vm.ShowBackupSuggestion);
    }

    [Fact]
    public async Task A_recent_export_keeps_the_Dashboard_quiet()
    {
        await _repository.AddAsync(NewDue("Rent", 3));
        var backups = new MemoryBackupStateStorage();
        backups.Write(new(LastExportUtc: Now.AddDays(-2)));
        var vm = new DashboardViewModel(_database, _repository, new FixedClock(Now), backups: backups);
        await vm.LoadCommand.ExecuteAsync(null);

        Assert.False(vm.ShowBackupSuggestion);
        Assert.Equal("Last exported 03 Nov 2026", BackupRules.LastExportText(backups.Read()));
    }

    // ---- UX52: Settings Save only with changes ----

    [Fact]
    public void Settings_has_changes_only_while_the_draft_differs()
    {
        var service = new AppPreferencesService(new MemoryPreferencesStorage());
        var vm = new SettingsViewModel(service);
        vm.LoadCommand.Execute(null);
        Assert.False(vm.HasChanges);

        vm.SelectedThemeIndex = 2;
        Assert.True(vm.HasChanges);
        vm.SelectedThemeIndex = 0;
        Assert.False(vm.HasChanges);

        vm.FirstPayday = 30; // the same pair in the other order is no change
        vm.SecondPayday = 15;
        Assert.False(vm.HasChanges);
        vm.SecondPayday = 10;
        Assert.True(vm.HasChanges);

        vm.SaveCommand.Execute(null);
        Assert.Equal("Preferences saved.", vm.Message);
        Assert.False(vm.HasChanges);
    }

    [Fact]
    public void After_a_failed_load_Save_stays_available_to_replace_the_stored_preferences()
    {
        var vm = new SettingsViewModel(new AppPreferencesService(new MemoryPreferencesStorage { FailRead = true }));
        vm.LoadCommand.Execute(null);
        Assert.True(vm.HasChanges);
    }

    [Fact]
    public void Settings_announces_HasChanges_when_a_draft_field_changes()
    {
        var vm = new SettingsViewModel(new AppPreferencesService(new MemoryPreferencesStorage()));
        vm.LoadCommand.Execute(null);
        var raised = 0;
        vm.PropertyChanged += (_, e) => { if (e.PropertyName == nameof(SettingsViewModel.HasChanges)) raised++; };
        vm.SelectedWeekStartIndex = 1;
        vm.FirstPayday = 1;
        Assert.Equal(2, raised);
    }

    // ---- UX17: reminder state on the bell ----

    [Fact]
    public void Reminder_summary_names_the_state_for_the_bell_and_the_Settings_row()
    {
        var off = new ReminderSettings();
        var on = new ReminderSettings(Enabled: true, DayBefore: true, MinuteOfDay: 9 * 60);
        var onNoDayBefore = on with { DayBefore = false, MinuteOfDay = 18 * 60 + 30 };

        Assert.Equal("Off", ReminderSummaryText.For(off));
        Assert.Equal("Reminders off", ReminderSummaryText.Spoken(off));
        Assert.Equal("bell_off", ReminderSummaryText.GlyphFor(off));
        Assert.Equal("On · 09:00 Manila · day before", ReminderSummaryText.For(on));
        Assert.Equal("Reminders on, 09:00 Manila", ReminderSummaryText.Spoken(on));
        Assert.Equal("bell", ReminderSummaryText.GlyphFor(on));
        Assert.Equal("On · 18:30 Manila", ReminderSummaryText.For(onNoDayBefore));
    }

    // ---- UX51: the Type sheet and the Delete wording ----

    [Fact]
    public void Type_sheet_marks_the_current_type_and_reads_either_form_back()
    {
        var editor = new DueEditViewModel(_database, _repository, new FixedClock(Now)) { SelectedCategory = DueCategory.Task };

        Assert.Equal(["Bill", "Subscription", "Task · current", "Other"], editor.TypeChoices);
        Assert.Equal(DueCategory.Task, DueEditViewModel.ParseTypeChoice("Task · current"));
        Assert.Equal(DueCategory.Bill, DueEditViewModel.ParseTypeChoice("Bill"));
        Assert.Null(DueEditViewModel.ParseTypeChoice("Cancel"));
        Assert.Null(DueEditViewModel.ParseTypeChoice(null));
        Assert.Null(DueEditViewModel.ParseTypeChoice("1")); // a number is not a type name
    }

    [Fact]
    public async Task Delete_confirmation_says_Undo_is_available()
    {
        var due = NewDue("Rent", 3);
        await _repository.AddAsync(due);
        var editor = new DueEditViewModel(_database, _repository, new FixedClock(Now));
        editor.PrepareForEdit(due.Id.ToString("D"));
        await editor.LoadCommand.ExecuteAsync(null);

        Assert.Contains("“Rent”", editor.DeleteConfirmationMessage);
        Assert.Contains("You can undo this", editor.DeleteConfirmationMessage);
        Assert.DoesNotContain("cannot undo", editor.DeleteConfirmationMessage);
    }

    // ---- UX46: Clear search in the category picker ----

    [Fact]
    public void Clear_search_shows_every_category_again()
    {
        var picker = new PhilippineCategoryPickerViewModel(PhilippineCategories.OtherId);
        var all = picker.Groups.Sum(group => group.Count);
        picker.Query = "zzzz-no-such-category";
        Assert.Empty(picker.Groups);

        picker.ClearSearchCommand.Execute(null);

        Assert.Equal("", picker.Query);
        Assert.Equal(all, picker.Groups.Sum(group => group.Count));
    }

    // ---- UX49: radii ----

    [Theory]
    [InlineData(48, 24)]
    [InlineData(37, 18)]
    [InlineData(0, 0)]
    public void A_pill_radius_is_half_the_height(double height, double radius) => Assert.Equal(radius, LayoutRules.PillRadius(height));

    [Fact]
    public void Inner_radius_is_outer_minus_padding()
    {
        Assert.Equal(10, LayoutRules.InnerRadius(14, 4)); // segmented control: host 14, padding 4, segment 10
        Assert.Equal(0, LayoutRules.InnerRadius(4, 8));
    }

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }
}
