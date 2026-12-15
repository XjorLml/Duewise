using System.Windows.Input;

namespace DueDateChecker.App.Pages;

/// <summary>
/// A native button with a drawn <see cref="Glyph"/> beside its text, such as the prototype's "✓ Save"
/// (UX42 option A, asset refresh 2026-12-14). Android's Button can show only text or an image file,
/// and the app font has no ✓, so the button underneath keeps the style, focus ring, pressed and
/// disabled states and the spoken name, while the glyph and text are drawn on top in the colour,
/// font and padding that the button's style gives it.
/// </summary>
public sealed class GlyphButton : ContentView
{
    // Declared first: static fields initialise in order, and ButtonPaddingProperty below reads it.
    /// <summary>The default of <see cref="ButtonPadding"/>: keep the style's padding.</summary>
    private static readonly Thickness Unset = new(-1);

    public static readonly BindableProperty TextProperty = BindableProperty.Create(
        nameof(Text), typeof(string), typeof(GlyphButton), "", propertyChanged: (view, _, _) => ((GlyphButton)view).UpdateText());

    public static readonly BindableProperty GlyphProperty = BindableProperty.Create(
        nameof(Glyph), typeof(string), typeof(GlyphButton), "", propertyChanged: (view, _, _) => ((GlyphButton)view).UpdateGlyph());

    public static readonly BindableProperty GlyphAtEndProperty = BindableProperty.Create(
        nameof(GlyphAtEnd), typeof(bool), typeof(GlyphButton), false, propertyChanged: (view, _, _) => ((GlyphButton)view).UpdateGlyph());

    public static readonly BindableProperty GlyphSizeProperty = BindableProperty.Create(
        nameof(GlyphSize), typeof(double), typeof(GlyphButton), 20d, propertyChanged: (view, _, value) => ((GlyphButton)view)._glyph.Size = (double)value);

    public static readonly BindableProperty ButtonStyleProperty = BindableProperty.Create(
        nameof(ButtonStyle), typeof(Style), typeof(GlyphButton), null, propertyChanged: (view, _, value) => ((GlyphButton)view)._button.Style = (Style)value);

    public static readonly BindableProperty ButtonPaddingProperty = BindableProperty.Create(
        nameof(ButtonPadding), typeof(Thickness), typeof(GlyphButton), Unset, propertyChanged: (view, _, value) =>
        {
            if ((Thickness)value != Unset) ((GlyphButton)view)._button.Padding = (Thickness)value;
        });


    public static readonly BindableProperty CommandProperty = BindableProperty.Create(
        nameof(Command), typeof(ICommand), typeof(GlyphButton), null, propertyChanged: (view, _, value) => ((GlyphButton)view)._button.Command = (ICommand?)value);

    public static readonly BindableProperty CommandParameterProperty = BindableProperty.Create(
        nameof(CommandParameter), typeof(object), typeof(GlyphButton), null, propertyChanged: (view, _, value) => ((GlyphButton)view)._button.CommandParameter = value);

    public static readonly BindableProperty DescriptionProperty = BindableProperty.Create(
        nameof(Description), typeof(string), typeof(GlyphButton), null, propertyChanged: (view, _, _) => ((GlyphButton)view).UpdateText());

    public static readonly BindableProperty HintProperty = BindableProperty.Create(
        nameof(Hint), typeof(string), typeof(GlyphButton), null, propertyChanged: (view, _, value) => SemanticProperties.SetHint(((GlyphButton)view)._button, (string?)value));

    private readonly Button _button = new() { Text = "" };
    private readonly Glyph _glyph = new() { Size = 20, VerticalOptions = LayoutOptions.Center };
    private readonly Label _label = new() { VerticalOptions = LayoutOptions.Center, LineBreakMode = LineBreakMode.WordWrap, HorizontalTextAlignment = TextAlignment.Center };
    private readonly Grid _drawing = new() { ColumnSpacing = 8, HorizontalOptions = LayoutOptions.Center, VerticalOptions = LayoutOptions.Center, InputTransparent = true, CascadeInputTransparent = true };

    public GlyphButton()
    {
        // The drawing copies the look the button's style would give its own text.
        _label.SetBinding(Label.TextColorProperty, new Binding(nameof(Button.TextColor), source: _button));
        _label.SetBinding(Label.FontFamilyProperty, new Binding(nameof(Button.FontFamily), source: _button));
        _label.SetBinding(Label.FontSizeProperty, new Binding(nameof(Button.FontSize), source: _button));
        _label.SetBinding(Label.FontAutoScalingEnabledProperty, new Binding(nameof(Button.FontAutoScalingEnabled), source: _button));
        _glyph.SetBinding(Pages.Glyph.ColorProperty, new Binding(nameof(Button.TextColor), source: _button));
        _drawing.SetBinding(MarginProperty, new Binding(nameof(Button.Padding), source: _button));
        AutomationProperties.SetIsInAccessibleTree(_label, false);

        _drawing.Children.Add(_glyph);
        _drawing.Children.Add(_label);
        _button.Clicked += (_, e) => Clicked?.Invoke(this, e);

        // The button has no text of its own, so it fills the size the drawing asks for.
        Content = new Grid { Children = { _button, _drawing } };
        PropertyChanged += (_, e) =>
        {
            if (e.PropertyName == nameof(IsEnabled)) _drawing.Opacity = IsEnabled ? 1 : 0.4; // matches the Disabled state in BaseButton
        };
        UpdateGlyph();
        UpdateText();
    }

    public event EventHandler<EventArgs>? Clicked;

    public string Text { get => (string)GetValue(TextProperty); set => SetValue(TextProperty, value); }
    /// <summary>A <see cref="Pages.Glyph"/> kind such as "check" or "next"; empty shows the text alone.</summary>
    public string Glyph { get => (string)GetValue(GlyphProperty); set => SetValue(GlyphProperty, value); }
    public bool GlyphAtEnd { get => (bool)GetValue(GlyphAtEndProperty); set => SetValue(GlyphAtEndProperty, value); }
    /// <summary>DESIGN §7 buttons: icon 20, gap 8.</summary>
    public double GlyphSize { get => (double)GetValue(GlyphSizeProperty); set => SetValue(GlyphSizeProperty, value); }
    /// <summary>The style of the native button; the implicit Button style (primary) when unset.</summary>
    public Style? ButtonStyle { get => (Style?)GetValue(ButtonStyleProperty); set => SetValue(ButtonStyleProperty, value); }
    /// <summary>Overrides the style's padding, as a Padding set on a plain Button would.</summary>
    public Thickness ButtonPadding { get => (Thickness)GetValue(ButtonPaddingProperty); set => SetValue(ButtonPaddingProperty, value); }
    public ICommand? Command { get => (ICommand?)GetValue(CommandProperty); set => SetValue(CommandProperty, value); }
    public object? CommandParameter { get => GetValue(CommandParameterProperty); set => SetValue(CommandParameterProperty, value); }
    /// <summary>The spoken name; the text when unset. The glyph is never announced.</summary>
    public string? Description { get => (string?)GetValue(DescriptionProperty); set => SetValue(DescriptionProperty, value); }
    public string? Hint { get => (string?)GetValue(HintProperty); set => SetValue(HintProperty, value); }

    private void UpdateText()
    {
        _label.Text = Text;
        SemanticProperties.SetDescription(_button, string.IsNullOrEmpty(Description) ? Text : Description);
    }

    private void UpdateGlyph()
    {
        var hasGlyph = !string.IsNullOrEmpty(Glyph);
        _glyph.Kind = Glyph;
        _glyph.IsVisible = hasGlyph;
        _drawing.ColumnSpacing = hasGlyph ? 8 : 0;
        _drawing.ColumnDefinitions = new ColumnDefinitionCollection(new ColumnDefinition(GridLength.Auto), new ColumnDefinition(GridLength.Auto));
        Grid.SetColumn(_glyph, GlyphAtEnd ? 1 : 0);
        Grid.SetColumn(_label, GlyphAtEnd ? 0 : 1);
    }
}
