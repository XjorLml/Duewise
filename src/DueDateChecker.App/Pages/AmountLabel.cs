using System.Text.RegularExpressions;

namespace DueDateChecker.App.Pages;

/// <summary>
/// DG3 (specs/distinctive-design, option A, chosen 2026-12-15): an amount whose centavos are set smaller
/// and lighter than its pesos ("₱12,850" then ".00"), always with tabular figures (Android "tnum",
/// MauiProgram). The whole amount stays one label, so it is read as one value. Text that is not a
/// formatted amount, such as "No amount", is shown unchanged, so the label's own style and triggers apply.
/// </summary>
public sealed partial class AmountLabel : Label
{
    /// <summary>Centavos as a share of the label's font size (DESIGN §4 amount style).</summary>
    public const double CentavoScale = 0.62;

    public static readonly BindableProperty AmountProperty = BindableProperty.Create(
        nameof(Amount), typeof(string), typeof(AmountLabel), "", propertyChanged: (view, _, _) => ((AmountLabel)view).Update());

    public string Amount { get => (string)GetValue(AmountProperty); set => SetValue(AmountProperty, value); }

    public AmountLabel() => PropertyChanged += (_, e) =>
    {
        // The centavo size follows the style's font size, which is applied after construction.
        if (e.PropertyName == nameof(FontSize)) Update();
    };

    /// <summary>Splits a formatted amount into pesos and centavos; null when the text is not one.</summary>
    public static (string Pesos, string Centavos)? Split(string? amount)
        => amount is not null && CentavoPattern().Match(amount) is { Success: true } match
            ? (match.Groups[1].Value, match.Groups[2].Value)
            : null;

    private void Update()
    {
        if (Split(Amount) is not { } parts)
        {
            FormattedText = null;
            Text = Amount;
            return;
        }
        var centavos = new Span { Text = parts.Centavos, FontFamily = "JakartaMedium", FontSize = Math.Round(FontSize * CentavoScale, 1) };
        centavos.SetAppThemeColor(Span.TextColorProperty, Theme.Color("TextSecondaryLight"), Theme.Color("TextSecondaryDark"));
        Text = null;
        FormattedText = new FormattedString { Spans = { new Span { Text = parts.Pesos }, centavos } };
    }

    [GeneratedRegex(@"^(.*\d)(\.\d\d)$", RegexOptions.CultureInvariant)]
    private static partial Regex CentavoPattern();
}
