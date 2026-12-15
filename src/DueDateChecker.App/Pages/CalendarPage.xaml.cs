using DueDateChecker.App.ViewModels;
using Microsoft.Maui.Dispatching;

namespace DueDateChecker.App.Pages;

public partial class CalendarPage : ContentPage
{
    private const int CellCount = 42;
    private readonly CalendarViewModel _viewModel;
    private readonly IDispatcherTimer _dateTimer;
    private readonly Label[] _weekdayLabels = new Label[7];
    private readonly DayCell[] _cells = new DayCell[CellCount];
    private Task? _refreshTask;
    private bool _navigating;

    public CalendarPage(CalendarViewModel viewModel)
    {
        InitializeComponent();
        BindingContext = _viewModel = viewModel;
        PageLayout.Connect(this, PageContent, heading: Heading, scrollsInside: true, underBar: true, listEnd: ListEnd);
        _dateTimer = Dispatcher.CreateTimer();
        _dateTimer.Interval = TimeSpan.FromMinutes(1);
        _dateTimer.Tick += (_, _) => _viewModel.RefreshDate();
        Appearing += async (_, _) => { _dateTimer.Start(); await RefreshAsync(); };
        Disappearing += (_, _) => _dateTimer.Stop();
        _viewModel.PropertyChanged += (_, args) =>
        {
            if (args.PropertyName is nameof(CalendarViewModel.Days) or nameof(CalendarViewModel.Weekdays)) UpdateMonth();
        };
        MonthGrid.SizeChanged += (_, _) => FitDayCells();
        BuildMonthGrid();
        UpdateMonth();
    }

    private double _dayCellMinimumWidth = LayoutRules.DayCellWidth;

    // UX15: recompute the cell minimum only when the row width changes it, so resizing settles in one pass.
    private void FitDayCells()
    {
        var width = LayoutRules.DayCellMinimumWidth(MonthGrid.Width);
        if (width == _dayCellMinimumWidth) return;
        _dayCellMinimumWidth = width;
        foreach (var cell in _cells) cell.Root.MinimumWidthRequest = width;
    }

    public Task RefreshAsync()
    {
        _viewModel.RefreshPreferences();
        if (_refreshTask is { IsCompleted: false }) return _refreshTask;
        return _refreshTask = _viewModel.LoadCommand.ExecuteAsync(null);
    }

    // CP01 (specs/calendar-performance): the weekday row and all 42 day cells are created once.
    // Rebuilding them on every visit, tap and month change was the cause of the Calendar lag.
    private void BuildMonthGrid()
    {
        for (var row = 0; row < 7; row++) MonthGrid.RowDefinitions.Add(new RowDefinition { Height = GridLength.Auto });
        var caption = (Style)Application.Current!.Resources["CaptionLabel"];
        for (var column = 0; column < 7; column++)
            MonthGrid.Add(_weekdayLabels[column] = new Label { Style = caption, HorizontalTextAlignment = TextAlignment.Center }, column, 0);
        for (var index = 0; index < CellCount; index++)
            MonthGrid.Add((_cells[index] = new DayCell(_dayCellMinimumWidth)).Root, index % 7, index / 7 + 1);
    }

    // CP02–CP04: only cells whose day changed are touched; selecting a date updates two cells.
    private void UpdateMonth()
    {
        var weekdays = _viewModel.Weekdays;
        for (var column = 0; column < _weekdayLabels.Length; column++)
            if (_weekdayLabels[column].Text != weekdays[column]) _weekdayLabels[column].Text = weekdays[column];
        var days = _viewModel.Days;
        for (var index = 0; index < CellCount; index++)
            _cells[index].Show(index < days.Count ? days[index] : null, _viewModel.SelectDate);
    }

    // Prototype day cell (DESIGN calendar grid, PA06): the number with "1 due" / "2 dues" beneath in
    // smaller type; selected is a primary fill, today a 2 dp primary outline. DG3 (specs/distinctive-design,
    // option A): a day with dues also shows the coral due-date dot at the number's top right, never alone
    // (the count stays); on the selected fill it sits in an OnPrimary ring. The drawing is decorative
    // and a transparent native Button on top carries the tap and the full spoken date.
    private sealed class DayCell
    {
        private readonly Border _frame;
        private readonly Label _number;
        private readonly Label _count;
        private readonly BoxView _dot;
        private readonly BoxView _ring;
        private Button? _button;
        private CalendarDay? _shown;

        public Grid Root { get; }

        public DayCell(double minimumWidth)
        {
            _frame = new Border
            {
                StrokeShape = new Microsoft.Maui.Controls.Shapes.RoundRectangle { CornerRadius = 12 },
                StrokeThickness = 0,
                InputTransparent = true,
                Padding = new Thickness(0, 6),
            };
            AutomationProperties.SetExcludedWithChildren(_frame, true);
            _frame.SetAppTheme<Brush>(Border.StrokeProperty, new SolidColorBrush(Theme.Color("PrimaryLight")), new SolidColorBrush(Theme.Color("PrimaryDark")));
            _number = new Label { FontFamily = "JakartaMedium", FontSize = 16, HorizontalTextAlignment = TextAlignment.Center };
            _count = new Label { FontFamily = "JakartaMedium", FontSize = 10, HorizontalTextAlignment = TextAlignment.Center, IsVisible = false, LineBreakMode = LineBreakMode.NoWrap };
            _ring = new BoxView { WidthRequest = 9, HeightRequest = 9, CornerRadius = 4.5, HorizontalOptions = LayoutOptions.Center, VerticalOptions = LayoutOptions.Start, IsVisible = false };
            _ring.SetAppThemeColor(BoxView.ColorProperty, Theme.Color("OnPrimaryLight"), Theme.Color("OnPrimaryDark"));
            _dot = new BoxView { WidthRequest = 6, HeightRequest = 6, CornerRadius = 3, HorizontalOptions = LayoutOptions.Center, VerticalOptions = LayoutOptions.Start, IsVisible = false };
            _dot.SetAppThemeColor(BoxView.ColorProperty, Theme.Color("DueMarkerLight"), Theme.Color("DueMarkerDark"));
            var number = new Grid { Children = { _number, _ring, _dot } };
            _frame.Content = new VerticalStackLayout { Spacing = 0, VerticalOptions = LayoutOptions.Center, Children = { number, _count } };
            Root = new Grid { MinimumWidthRequest = minimumWidth, MinimumHeightRequest = 52, IsVisible = false, Children = { _frame } };
        }

        public void Show(CalendarDay? day, Action<DateOnly> select)
        {
            if (day == _shown) return;
            var previous = _shown;
            _shown = day;
            if (day?.Date is not { } date)
            {
                Root.IsVisible = false;
                RemoveButton(); // a blank position must not expose a stale date
                return;
            }

            // CP04: an AutomationId can be set only once, and verification finds days by date,
            // so a cell gets a fresh tap button only when its date changes.
            if (_button is null || previous?.Date != date)
            {
                RemoveButton();
                _button = new Button { Style = (Style)Application.Current!.Resources["OverlayButton"], MinimumWidthRequest = 0, AutomationId = $"CalendarDay-{date:yyyy-MM-dd}" };
                _button.Clicked += (_, _) => select(date);
                Root.Add(_button);
            }
            SemanticProperties.SetDescription(_button, day.AccessibilityText);

            var text = date.Day.ToString(System.Globalization.CultureInfo.InvariantCulture);
            if (_number.Text != text)
            {
                _number.Text = text;
                // Beside the number's top right: one digit is about 9 dp wide, two about 19 dp.
                _dot.TranslationX = _ring.TranslationX = text.Length == 1 ? 9 : 14;
                _dot.TranslationY = 2;
                _ring.TranslationY = 0.5;
            }
            _count.Text = day.Indicator;
            _count.IsVisible = _dot.IsVisible = day.Count > 0;
            _ring.IsVisible = day.Count > 0 && day.IsSelected;
            if (previous?.Date is null || previous.IsSelected != day.IsSelected || previous.IsToday != day.IsToday) Paint(day.IsSelected, day.IsToday);
            Root.IsVisible = true;
        }

        // Always app-theme values: switching between a theme binding and a local value could leave a stale colour.
        private void Paint(bool selected, bool today)
        {
            _frame.StrokeThickness = today && !selected ? 2 : 0;
            if (selected) _frame.SetAppThemeColor(VisualElement.BackgroundColorProperty, Theme.Color("PrimaryLight"), Theme.Color("PrimaryDark"));
            else _frame.SetAppThemeColor(VisualElement.BackgroundColorProperty, Colors.Transparent, Colors.Transparent);
            _number.FontFamily = selected ? "JakartaBold" : "JakartaMedium";
            var (light, dark) = selected ? ("OnPrimaryLight", "OnPrimaryDark") : ("TextLight", "TextDark");
            _number.SetAppThemeColor(Label.TextColorProperty, Theme.Color(light), Theme.Color(dark));
            var (countLight, countDark) = selected ? ("OnPrimaryLight", "OnPrimaryDark") : ("TextSecondaryLight", "TextSecondaryDark");
            _count.SetAppThemeColor(Label.TextColorProperty, Theme.Color(countLight), Theme.Color(countDark));
        }

        private void RemoveButton()
        {
            if (_button is null) return;
            Root.Remove(_button);
            _button = null;
        }
    }

    private async void OnRemindersClicked(object? sender, EventArgs e) => await NavigateAsync(nameof(ReminderSettingsPage));

    private void OnPreviousClicked(object? sender, EventArgs e) => _viewModel.MoveMonth(-1);
    private void OnNextClicked(object? sender, EventArgs e) => _viewModel.MoveMonth(1);
    private void OnTodayClicked(object? sender, EventArgs e) => _viewModel.ResetToday();

    private async void OnDueSelected(object? sender, SelectionChangedEventArgs e)
    {
        var item = e.CurrentSelection.OfType<DashboardItem>().FirstOrDefault();
        Results.SelectedItem = null;
        if (item is not null) await NavigateAsync($"{nameof(DueDetailPage)}?id={item.Id:D}");
    }

    private async Task NavigateAsync(string route)
    {
        if (_navigating || !_viewModel.CanNavigate) return;
        _navigating = true;
        try { await Shell.Current.GoToAsync(route); }
        catch (Exception) { _viewModel.ReportNavigationError(); }
        finally { _navigating = false; }
    }
}
