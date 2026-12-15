namespace DueDateChecker.App.Pages;

/// <summary>DESIGN §5 margins in MAUI logical units, independent of text scaling.
/// Focus baseline: 20 dp content inset, 14 dp in compact frames, wider on tablets.</summary>
internal static class PageLayout
{
    /// <param name="footer">An optional fixed action row below the scrolling content; it shares the horizontal margins.</param>
    /// <param name="extraBottom">Extra bottom clearance, used by root pages so the last row stays clear of the raised Add action.</param>
    /// <param name="heading">A root page's main heading, made compact in landscape (UX16).</param>
    /// <param name="scrollsInside">The content is a list that scrolls itself (CollectionView): no bottom padding outside it, so rows scroll right up to the bottom bar; the page adds a footer spacer inside the list instead.</param>
    /// <param name="header">An optional fixed row above the scrolling content (onboarding's Skip bar); it shares the horizontal margins.</param>
    /// <param name="underBar">A root page that the floating glass bar covers: its content, footer and list end
    /// keep <see cref="BottomBarInset.Height"/> clear at the bottom (GQ1, decided 2026-12-15).</param>
    /// <param name="listEnd">With <paramref name="scrollsInside"/>, the list's footer view; its bottom margin grows by the bar clearance so the last row can scroll above the bar.</param>
    public static void Connect(ContentPage page, Layout content, Layout? footer = null, double extraBottom = 0, Label? heading = null, bool scrollsInside = false, Layout? header = null,
        bool underBar = false, View? listEnd = null)
    {
        var listEndMargin = listEnd is null ? new Thickness(0) : listEnd.Margin;
        page.SizeChanged += (_, _) => Apply();
        page.Loaded += (_, _) => Apply();
        if (underBar) BottomBarInset.Changed += (_, _) => Apply(); // root pages live as long as the app

        void Apply()
        {
            var bar = underBar ? BottomBarInset.Height : 0;
            if (listEnd is not null)
                listEnd.Margin = new Thickness(listEndMargin.Left, listEndMargin.Top, listEndMargin.Right, listEndMargin.Bottom + bar);
            var width = page.Width;
            if (width <= 0) return;
            var margin = width < 360 ? 14 : width < 600 ? 20 : width < 840 ? 32 : 40;
            var readable = Math.Min(width, width >= 840 ? 720 : width >= 600 ? 640 : width);
            content.WidthRequest = readable;
            content.HorizontalOptions = LayoutOptions.Center;
            content.Padding = new Thickness(margin, 12, margin, scrollsInside ? 0 : 24 + extraBottom + (footer is null ? bar : 0));
            if (heading is not null) heading.FontSize = ViewModels.LayoutRules.RootHeadingSize(width, page.Height);
            if (header is not null)
            {
                header.WidthRequest = readable;
                header.HorizontalOptions = LayoutOptions.Center;
                header.Padding = new Thickness(margin, 4, margin, 0);
            }
            if (footer is null) return;
            footer.WidthRequest = readable;
            footer.HorizontalOptions = LayoutOptions.Center;
            footer.Padding = new Thickness(margin, 12, margin, 12);
            // The footer (Settings' Save bar) sits above the floating bar; the page shows through the glass beneath it.
            if (underBar) footer.Margin = new Thickness(0, 0, 0, bar);
        }
    }
}
