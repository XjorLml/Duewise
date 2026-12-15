using DueDateChecker.App.ViewModels;

namespace DueDateChecker.App.Pages;

/// <summary>Single-choice segmented control. Bind <see cref="Options"/> to the labels and
/// <see cref="SelectedIndex"/> (two-way by default) to the chosen position; each segment is a real
/// Button so keyboard, switch and TalkBack users get a focusable, named control with a selected state.</summary>
public partial class SegmentedControl : ContentView
{
    public static readonly BindableProperty OptionsProperty = BindableProperty.Create(
        nameof(Options), typeof(IReadOnlyList<string>), typeof(SegmentedControl), null,
        propertyChanged: (bindable, _, _) => ((SegmentedControl)bindable).Rebuild());

    public static readonly BindableProperty SelectedIndexProperty = BindableProperty.Create(
        nameof(SelectedIndex), typeof(int), typeof(SegmentedControl), -1, BindingMode.TwoWay,
        propertyChanged: (bindable, _, _) => ((SegmentedControl)bindable).UpdateStyles());

    private const string PillAnimation = "segment-pill";
    private readonly List<Button> _segments = [];
    private bool _pillPlaced;

    public SegmentedControl()
    {
        InitializeComponent();
        // The track's width is known only after layout; a slide under way keeps going towards the new spot.
        Host.SizeChanged += (_, _) => MovePill(animate: Pill.AnimationIsRunning(PillAnimation));
    }

    public IReadOnlyList<string>? Options
    {
        get => (IReadOnlyList<string>?)GetValue(OptionsProperty);
        set => SetValue(OptionsProperty, value);
    }

    public int SelectedIndex
    {
        get => (int)GetValue(SelectedIndexProperty);
        set => SetValue(SelectedIndexProperty, value);
    }

    private void Rebuild()
    {
        Host.Children.Clear();
        Host.ColumnDefinitions.Clear();
        _segments.Clear();
        var options = Options ?? [];
        for (var index = 0; index < options.Count; index++)
        {
            var position = index;
            Host.ColumnDefinitions.Add(new ColumnDefinition { Width = GridLength.Star });
            var button = new Button { Text = options[index], AutomationId = $"{AutomationId}-{options[index]}" };
            button.Clicked += (_, _) => SelectedIndex = position;
            // Segments shrink briefly when pressed, like the glass bar's tabs in the prototype.
            button.Pressed += (_, _) => _ = button.ScaleToAsync(0.95, 90, Easing.CubicOut);
            button.Released += (_, _) => _ = button.ScaleToAsync(1, 160, Easing.CubicOut);
            _segments.Add(button);
            Host.Add(button, index, 0);
        }
        _pillPlaced = false;
        UpdateStyles();
    }

    private void UpdateStyles()
    {
        var resources = Application.Current?.Resources;
        if (resources is null) return;
        for (var index = 0; index < _segments.Count; index++)
        {
            var selected = index == SelectedIndex;
            _segments[index].Style = (Style)resources[selected ? "SegmentButtonSelected" : "SegmentButton"];
            SemanticProperties.SetDescription(_segments[index], $"{_segments[index].Text}, {(selected ? "selected" : "not selected")}");
        }
        // Only the switch you touch moves; arriving on a page, or the first placement, puts the pill there at once.
        MovePill(animate: _pillPlaced);
    }

    /// <summary>Places the pill behind the selected segment, sliding with a slight stretch on the iOS curve
    /// (MotionRules). System "Remove animations" makes MAUI animations end at once.</summary>
    private void MovePill(bool animate)
    {
        var count = _segments.Count;
        var index = SelectedIndex;
        if (count == 0 || index < 0 || index >= count || Host.Width <= 0)
        {
            Pill.IsVisible = false;
            _pillPlaced = false;
            return;
        }

        var (x, width) = MotionRules.SegmentPill(index, count, Host.Width, Host.ColumnSpacing);
        Pill.AbortAnimation(PillAnimation);
        Pill.WidthRequest = width;
        Pill.IsVisible = true;
        var from = Pill.TranslationX;
        _pillPlaced = true;
        if (!animate || Math.Abs(x - from) < 0.5)
        {
            Pill.TranslationX = x;
            Pill.ScaleX = Pill.ScaleY = 1;
            return;
        }

        var stretch = MotionRules.PillStretch(x - from);
        new Animation(t =>
        {
            Pill.TranslationX = from + (x - from) * MotionRules.IosCurve(t);
            Pill.ScaleX = MotionRules.PillScaleX(t, stretch);
            Pill.ScaleY = MotionRules.PillScaleY(t, stretch);
        }).Commit(Pill, PillAnimation, 16, (uint)MotionRules.PillMs, Easing.Linear, (_, _) =>
        {
            Pill.ScaleX = Pill.ScaleY = 1;
        });
    }
}
