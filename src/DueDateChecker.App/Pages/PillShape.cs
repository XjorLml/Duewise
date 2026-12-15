using Microsoft.Maui.Controls.Shapes;

namespace DueDateChecker.App.Pages;

/// <summary>
/// UX49 (decided 2026-12-15, option A): the pill radius is half the control's height, computed whenever the
/// size changes, so chips and status badges stay true pills at 200 % text. Attach with <c>PillShape.IsOn="True"</c>
/// on a Button or a Border (also from a style).
/// </summary>
public static class PillShape
{
    public static readonly BindableProperty IsOnProperty = BindableProperty.CreateAttached(
        "IsOn", typeof(bool), typeof(PillShape), false, propertyChanged: OnChanged);

    public static bool GetIsOn(BindableObject view) => (bool)view.GetValue(IsOnProperty);
    public static void SetIsOn(BindableObject view, bool value) => view.SetValue(IsOnProperty, value);

    private static void OnChanged(BindableObject bindable, object oldValue, object newValue)
    {
        if (bindable is not VisualElement view) return;
        view.SizeChanged -= OnSizeChanged;
        if ((bool)newValue) { view.SizeChanged += OnSizeChanged; Apply(view); }
    }

    private static void OnSizeChanged(object? sender, EventArgs e)
    {
        if (sender is VisualElement view) Apply(view);
    }

    private static void Apply(VisualElement view)
    {
        if (view.Height <= 0) return;
        var radius = ViewModels.LayoutRules.PillRadius(view.Height);
        switch (view)
        {
            case Button button when button.CornerRadius != (int)radius:
                button.CornerRadius = (int)radius;
                break;
            case Border border when border.StrokeShape is not RoundRectangle { CornerRadius.TopLeft: var current } || current != radius:
                border.StrokeShape = new RoundRectangle { CornerRadius = radius };
                break;
        }
    }
}
