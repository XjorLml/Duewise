using DueDateChecker.App.Services;
using DueDateChecker.App.ViewModels;
using DueDateChecker.Core.Data;
using DueDateChecker.Core.Domain;

namespace DueDateChecker.App.Tests;

/// <summary>UX improvements round 5 (specs/ux-improvements-5): UX57, amounts pasted as they are written.
/// UX36 is covered in DashboardTests and DuesFilterTests; UX37, UX38 and UX56 are XAML and style changes.</summary>
public sealed class UxImprovements5Tests : IDisposable
{
    private readonly string _path = Path.Combine(Path.GetTempPath(), $"app-ux5-{Guid.NewGuid():N}.db");
    private readonly DatabaseDispatcher _database;
    private readonly SqliteDueRepository _repository;
    private readonly TimeProvider _clock = new FixedClock(new DateTimeOffset(2026, 12, 14, 1, 0, 0, TimeSpan.Zero));

    public UxImprovements5Tests()
    {
        new DatabaseInitializer(_path).Initialize();
        _repository = new SqliteDueRepository(_path);
        _database = new DatabaseDispatcher(new DatabaseInitializer(_path));
    }

    public void Dispose()
    {
        TestDatabase.ClearPool(_path);
        File.Delete(_path);
    }

    private DueEditViewModel NewBill(string amount)
    {
        var editor = new DueEditViewModel(_database, _repository, _clock) { Title = "Electricity", SelectedCategory = DueCategory.Bill };
        editor.AmountText = amount;
        return editor;
    }

    [Theory]
    [InlineData("₱1,250.00", "1250.00", 125000)]
    [InlineData("1,250", "1250", 125000)]
    [InlineData("PHP 850", "850", 85000)]
    [InlineData("php 850.5", "850.5", 85050)]
    [InlineData("₱ 12,000", "12000", 1200000)]
    [InlineData("₱1,234,567.89", "1234567.89", 123456789)]
    [InlineData("12.345", "12.345", 1235)]
    [InlineData(" 850 ", "850", 85000)]
    public async Task Amounts_written_like_bank_messages_are_accepted_and_saved_exactly(string typed, string shown, long centavos)
    {
        var editor = NewBill(typed);

        Assert.Equal(Money.FromCentavos(centavos).ToString(), editor.AmountPreview);
        editor.ValidateAmount();
        Assert.False(editor.HasAmountError);
        Assert.Equal(shown, editor.AmountText);

        await editor.SaveCommand.ExecuteAsync(null);
        Assert.True(editor.HasSaved);
        Assert.Equal(Money.FromCentavos(centavos), (await _repository.GetAsync(editor.SavedDueId!.Value))!.Amount);
    }

    [Fact]
    public async Task Save_accepts_a_pasted_amount_without_a_blur_first()
    {
        var editor = NewBill("₱1,250.00");
        await editor.SaveCommand.ExecuteAsync(null);
        Assert.True(editor.HasSaved);
        Assert.Equal(Money.FromCentavos(125000), (await _repository.GetAsync(editor.SavedDueId!.Value))!.Amount);
    }

    [Theory]
    [InlineData("1 250")]
    [InlineData("1,25")]
    [InlineData("12,34.5")]
    [InlineData("1,2345")]
    [InlineData("PHP850")]
    [InlineData("₱")]
    [InlineData("850 PHP")]
    [InlineData("-850")]
    [InlineData("１２３")]
    public async Task Ambiguous_amounts_are_still_refused_with_the_same_message_and_kept_as_typed(string typed)
    {
        var editor = NewBill(typed);

        editor.ValidateAmount();
        Assert.Equal("Enter a valid PHP amount, for example 1250.50, within the supported range.", editor.AmountError);
        Assert.Equal(typed, editor.AmountText);
        Assert.Equal("", editor.AmountPreview);

        await editor.SaveCommand.ExecuteAsync(null);
        Assert.False(editor.HasSaved);
        Assert.Empty(await _repository.ListActiveAsync());
    }

    [Fact]
    public void A_plain_amount_is_left_untouched_on_blur()
    {
        var editor = NewBill("1250.50");
        var changes = 0;
        editor.PropertyChanged += (_, e) => { if (e.PropertyName == nameof(DueEditViewModel.AmountText)) changes++; };
        editor.ValidateAmount();
        Assert.Equal(0, changes);
        Assert.Equal("1250.50", editor.AmountText);
    }

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }
}
