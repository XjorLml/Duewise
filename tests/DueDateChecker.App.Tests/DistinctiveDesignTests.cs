using DueDateChecker.App.Services;
using DueDateChecker.App.ViewModels;
using DueDateChecker.Core.Data;
using DueDateChecker.Core.Domain;

namespace DueDateChecker.App.Tests;

/// <summary>
/// DG1 (specs/distinctive-design, option A, chosen 2026-12-15): plain page titles with a live fact below,
/// taken from each page's own data (scenario DG02, the ViewModel part). Reminders is covered in ReminderTests.
/// </summary>
public sealed class DistinctiveDesignTests : IDisposable
{
    private static readonly DateOnly Today = new(2026, 11, 5); // a Thursday
    private readonly string _directory = Path.Combine(Path.GetTempPath(), $"distinctive-{Guid.NewGuid():N}");
    private readonly SqliteDueRepository _repository;
    private readonly DatabaseDispatcher _database;
    // 01:00 UTC is 09:00 in Asia/Manila on the same date.
    private readonly FixedClock _clock = new(new DateTimeOffset(2026, 11, 5, 1, 0, 0, TimeSpan.Zero));

    public DistinctiveDesignTests()
    {
        Directory.CreateDirectory(_directory);
        var path = Path.Combine(_directory, "dues.db");
        new DatabaseInitializer(path).Initialize();
        _repository = new SqliteDueRepository(path);
        _database = new DatabaseDispatcher(new DatabaseInitializer(path));
    }

    private Due NewDue(string title, int offset, long centavos, bool paid = false) =>
        Due.Create(title, Money.FromCentavos(centavos), Today.AddDays(offset), _clock.GetUtcNow()) with { IsPaid = paid };

    private async Task AddSample()
    {
        foreach (var due in new[]
        {
            NewDue("Water bill", -2, 100_000),        // overdue
            NewDue("Rent", 0, 250_000),               // due today
            NewDue("Internet", 5, 50_000),            // upcoming, 10 Nov
            NewDue("Phone load", 0, 99_900, true),    // paid
            NewDue("Insurance", 26, 70_000)           // upcoming, 1 Dec
        })
            await _repository.AddAsync(due);
    }

    [Fact]
    public async Task Dashboard_fact_is_the_short_date_and_the_total_before_payday()
    {
        var vm = new DashboardViewModel(_database, _repository, _clock);
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.Equal("Thu 05 Nov", vm.HeadingFactText); // nothing saved: the date alone

        await AddSample();
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.Equal("Thu 05 Nov · ₱4,000.00 before payday", vm.HeadingFactText);
        Assert.DoesNotContain(".", vm.HeadingFactText.Replace("4,000.00", ""));
    }

    [Fact]
    public async Task Dues_fact_counts_unpaid_and_overdue_across_all_dues_whatever_the_filter()
    {
        var vm = new DuesListViewModel(_database, _repository, _clock);
        Assert.Equal("", vm.HeadingFactText); // before the first load
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.Equal("No dues yet", vm.HeadingFactText);

        await AddSample();
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.Equal("4 unpaid · 1 overdue", vm.HeadingFactText);
        vm.SelectFilter("Paid");
        Assert.Equal("4 unpaid · 1 overdue", vm.HeadingFactText);
    }

    [Fact]
    public async Task Dues_fact_says_all_paid_and_drops_a_zero_overdue_count()
    {
        await _repository.AddAsync(NewDue("Phone load", 0, 99_900, true));
        var vm = new DuesListViewModel(_database, _repository, _clock);
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.Equal("All paid", vm.HeadingFactText);

        await _repository.AddAsync(NewDue("Internet", 5, 50_000));
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.Equal("1 unpaid", vm.HeadingFactText);
    }

    [Fact]
    public async Task Calendar_fact_counts_the_viewed_months_unpaid_dues_and_an_empty_day_states_its_date()
    {
        await AddSample();
        var vm = new CalendarViewModel(_database, _repository, _clock, new AppPreferencesService(new MemoryPreferencesStorage()));
        Assert.Equal("November 2026", vm.HeadingFactText); // before the first load
        await vm.LoadCommand.ExecuteAsync(null);
        Assert.Equal("November 2026 · 3 unpaid", vm.HeadingFactText); // paid and December dues excluded

        vm.MoveMonth(1);
        Assert.Equal("December 2026 · 1 unpaid", vm.HeadingFactText);
        vm.SelectDate(new DateOnly(2026, 12, 16));
        Assert.True(vm.IsDayEmpty);
        Assert.Equal("Nothing due on 16 Dec", vm.DayEmptyText);
    }

    public void Dispose()
    {
        TestDatabase.ClearPoolsUnder(_directory);
        try { Directory.Delete(_directory, true); } catch (IOException) { }
    }

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }
}
