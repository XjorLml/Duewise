using Android.Animation;
using Android.Content;
using Android.Graphics.Drawables;
using Android.Views;
using Android.Widget;
using Android.Content.Res;
using AndroidX.Core.View;
using Google.Android.Material.BottomNavigation;
using Google.Android.Material.Navigation;
using Google.Android.Material.Shape;
using Microsoft.Maui.Controls.Handlers.Compatibility;
using Microsoft.Maui.Controls.Platform.Compatibility;
using Microsoft.Maui.Platform;
using AView = Android.Views.View;
using AColor = Android.Graphics.Color;

namespace DueDateChecker.App.Platforms.Android;

/// <summary>
/// Android-only presentation of the Shell bottom bar. Shell owns the five slots and the
/// navigation; this renderer only (1) keeps the bar readable at large text, (2) disables the
/// centre slot that Shell reserved for Add, (3) floats the lime Add disc over that slot, and
/// (4) draws the glass Focus look (DESIGN §7 bottom bar, decided 2026-12-15): a floating rounded
/// card over the page with a translucent, blurred surface, a filled Primary icon and bold caption
/// for the selected tab, and Plus Jakarta Sans captions. Page motion lives in
/// <see cref="DuewiseShellItemRenderer"/>.
/// </summary>
public sealed class DuewiseShellRenderer : ShellRenderer
{
    protected override IShellItemRenderer CreateShellItemRenderer(ShellItem shellItem)
        => new DuewiseShellItemRenderer(this);

    protected override IShellBottomNavViewAppearanceTracker CreateBottomNavViewAppearanceTracker(ShellItem shellItem)
        => new TabAppearance(this, shellItem);

    private sealed class TabAppearance(IShellContext context, ShellItem item)
        : ShellBottomNavViewAppearanceTracker(context, item)
    {
        private const float DiscDp = 56f;      // DESIGN §7 floating action: 56 dp disc
        private const float RaiseDp = 16f;     // raised about 16 dp above the bar's top edge
        private const float RingDp = 4f;       // surface-coloured ring separating disc from bar
        private readonly IShellContext _context = context;
        private readonly ShellItem _item = item;
        private AddDock? _dock;

        public override void SetAppearance(BottomNavigationView bottomView, IShellAppearanceElement appearance)
        {
            base.SetAppearance(bottomView, appearance);
            var resources = bottomView.Resources!;
            // UX13: captions stop growing at LayoutRules.MaxCaptionScale, so the bar does too.
            var fontScale = Math.Clamp(resources.Configuration!.FontScale, 1f, (float)ViewModels.LayoutRules.MaxCaptionScale);
            // Native 56 dp crowds an enlarged caption against its icon. Keep the design's
            // 64 dp baseline and grow the bar with the capped text. The system navigation inset is
            // added below the card by AddDock, not inside it.
            var height = 64f + 20f * (fontScale - 1f);
            bottomView.SetMinimumHeight((int)Math.Ceiling(height * resources.DisplayMetrics!.Density));
            bottomView.LabelVisibilityMode = NavigationBarView.LabelVisibilityLabeled;

            var menu = bottomView.Menu;
            if (menu.Size() > AppShell.AddSlot)
            {
                // The slot keeps its width and its "Add" caption (the disc's visible label, restored
                // 2026-12-14 after being dropped earlier that day) but never selects a tab; the disc handles
                // taps. TalkBack skips the slot: the disc alone is the Add control, announced as "Add due".
                var slot = menu.GetItem(AppShell.AddSlot)!;
                slot.SetEnabled(false);
                void HideSlot()
                {
                    if (bottomView.FindViewById(slot.ItemId) is { } view) view.ImportantForAccessibility = ImportantForAccessibility.NoHideDescendants;
                }
                HideSlot();
                bottomView.Post(HideSlot); // item views may not exist yet on the first appearance pass
            }

            _dock ??= AddDock.Wrap(bottomView, _context.Shell as AppShell);
            _dock?.ApplyColors(appearance);
            ApplyGlassLook(bottomView, blurred: _dock?.HasBackdrop == true);
            _captions ??= CaptionFitter.Attach(bottomView, _item);
            _captions.ApplyIcons(); // Shell set plain icons again; swap in the selected-state pairs
        }

        private CaptionFitter? _captions;

        internal const float CardRadiusDp = 26f;  // glass bar: floating card (prototype glass-nav.css, 26 px)
        private const float CardMarginDp = 10f;   // page visible left, right and below the card
        internal const float CardElevationDp = 6f;
        private const float CardInnerPaddingDp = 4f;

        /// <summary>
        /// Glass look of the bar (GQ1/GQ4 and NQ1, decided 2026-12-15): a rounded card whose surface is
        /// 58% opaque in light and 52% in dark over a blurred copy of the page (Android 12+), with a 1 dp
        /// light edge. Without blur (Android 8–11) the surface stays 92% opaque so text beneath cannot
        /// compete with the captions. The selected tab has no pill: its icon becomes the filled glyph and
        /// turns Primary, and its caption is Primary and bold. Shell's base appearance runs first and sets
        /// plain colours; this replaces them on every call, so a theme change picks up the matching tokens.
        /// </summary>
        private static void ApplyGlassLook(BottomNavigationView bar, bool blurred)
        {
            var density = bar.Resources!.DisplayMetrics!.Density;
            int Dp(float dp) => (int)Math.Round(dp * density);
            var dark = IsDark;

            var card = new GradientDrawable();
            card.SetColor(WithAlpha(Token("Surface"), blurred ? (dark ? 0.52 : 0.58) : 0.92));
            card.SetCornerRadius(Dp(CardRadiusDp));
            card.SetStroke(Math.Max(1, Dp(1)), WithAlpha(AColor.White, dark ? 0.12 : 0.60));
            bar.Background = card;
            bar.Elevation = Dp(CardElevationDp);
            bar.ClipToOutline = true; // ripples stay inside the rounded corners
            // Inner side padding keeps the first and last captions clear of the rounded corners (prototype: 4 px).
            bar.SetPadding(Dp(CardInnerPaddingDp), bar.PaddingTop, Dp(CardInnerPaddingDp), bar.PaddingBottom);
            if (OperatingSystem.IsAndroidVersionAtLeast(28))
            {
                // With blur the opaque backdrop casts the shadow; a shadow under a translucent card would
                // show through it as a grey cast.
                var shadow = blurred ? AColor.Transparent : new AColor(bar.Context!.GetColor(Resource.Color.duewiseShadow));
                bar.SetOutlineSpotShadowColor(shadow);
                bar.SetOutlineAmbientShadowColor(shadow);
            }

            bar.ItemActiveIndicatorEnabled = false; // NQ1: no lime pill; lime stays on the Add disc only
            // Selected: the filled glyph in Primary. Others: outline in TextSecondary. The disabled Add slot has no icon.
            bar.ItemIconTintList = States(Token("Primary"), Token("Text"), Token("TextSecondary"));
            // Captions: selected Primary; the disabled Add slot is the disc's label, so it reads as Text; others TextSecondary.
            bar.ItemTextColor = States(Token("Primary"), Token("Text"), Token("TextSecondary"));
        }

        private static bool IsDark => Microsoft.Maui.Controls.Application.Current?.RequestedTheme == AppTheme.Dark;

        private static AColor WithAlpha(AColor color, double alpha)
            => new(color.R, color.G, color.B, (byte)Math.Round(255 * alpha));

        private static ColorStateList States(global::Android.Graphics.Color selected, global::Android.Graphics.Color disabled, global::Android.Graphics.Color other)
            => new(
                [[global::Android.Resource.Attribute.StateChecked], [-global::Android.Resource.Attribute.StateEnabled], []],
                [selected.ToArgb(), disabled.ToArgb(), other.ToArgb()]);

        /// <summary>A DESIGN colour token from Colors.xaml for the app's current theme (follows the in-app Appearance choice).</summary>
        internal static global::Android.Graphics.Color Token(string name)
        {
            var app = Microsoft.Maui.Controls.Application.Current;
            var key = name + (IsDark ? "Dark" : "Light");
            // A missing token must not crash the bar; grey shows up in review instead.
            return app?.Resources.TryGetValue(key, out var value) == true && value is Color color
                ? color.ToPlatform()
                : global::Android.Graphics.Color.Gray;
        }

        /// <summary>
        /// UX13 (decided 2026-11-06): every caption uses DESIGN's 12 sp caption size, follows the system text
        /// size only up to LayoutRules.MaxCaptionScale, and shrinks slightly when the longest caption would
        /// not fit its slot (narrow phones). Active and inactive captions get the same size, so selecting a
        /// tab no longer enlarges its caption past the slot. Runs after each layout because the slot width is
        /// only known then; it changes sizes only when they differ, so it settles after one pass.
        /// </summary>
        private sealed class CaptionFitter : Java.Lang.Object, ViewTreeObserver.IOnGlobalLayoutListener
        {
            private const float CaptionSp = 12f;   // DESIGN typography.caption
            private const float SlotPaddingDp = 4f; // keeps a caption off the slot's edges
            private const int MaxIconSwaps = 8;    // per slot; stops a layout loop if Material ever wraps the drawable
            private readonly BottomNavigationView _bar;
            private readonly ShellItem _item;
            private readonly Dictionary<int, int> _iconSwaps = [];
            private int _checked = -1;

            private CaptionFitter(BottomNavigationView bar, ShellItem item) => (_bar, _item) = (bar, item);

            public static CaptionFitter Attach(BottomNavigationView bar, ShellItem item)
            {
                var fitter = new CaptionFitter(bar, item);
                bar.ViewTreeObserver?.AddOnGlobalLayoutListener(fitter);
                return fitter;
            }

            public void OnGlobalLayout()
            {
                ApplyIcons();
                SettleCheckedIcon();
                var labels = Descendants(_bar).OfType<TextView>().ToList();
                var items = _bar.Menu.Size();
                if (labels.Count == 0 || items == 0 || _bar.Width <= 0) return;

                // Fonts first, so the fit below measures the faces that will be drawn (Jakarta is wider than Roboto).
                ApplyTypefaces(items);
                var resources = _bar.Resources!;
                var density = resources.DisplayMetrics!.Density;
                var basePx = CaptionSp * density;
                // Measure every caption at the normal size in its own typeface (the active one may be bold).
                var longestDp = labels.Max(label =>
                {
                    using var paint = new global::Android.Graphics.Paint(label.Paint) { TextSize = basePx };
                    return paint.MeasureText(label.Text ?? "");
                }) / density;
                var slotDp = (_bar.Width - _bar.PaddingLeft - _bar.PaddingRight) / density / items - 2 * SlotPaddingDp;

                var scale = ViewModels.LayoutRules.CaptionScale(resources.Configuration!.FontScale, slotDp, longestDp);
                var px = (float)(basePx * scale);
                foreach (var label in labels)
                {
                    if (Math.Abs(label.TextSize - px) > 0.5f) label.SetTextSize(global::Android.Util.ComplexUnitType.Px, px);
                }
            }

            /// <summary>
            /// Captions use the app's Plus Jakarta Sans like the Focus prototype: Bold for the selected tab,
            /// SemiBold for the Add disc's label, Medium otherwise. Material swaps label views when the
            /// selection changes, so this runs after every layout and only sets a face that differs.
            /// </summary>
            private void ApplyTypefaces(int items)
            {
                if (_bar.ChildCount == 0 || _bar.GetChildAt(0) is not ViewGroup menuView) return;
                for (var i = 0; i < menuView.ChildCount && i < items; i++)
                {
                    var face = i == AppShell.AddSlot ? Face("PlusJakartaSans-SemiBold.ttf")
                        : _bar.Menu.GetItem(i)!.IsChecked ? Face("PlusJakartaSans-Bold.ttf") : Face("PlusJakartaSans-Medium.ttf");
                    if (face is null || menuView.GetChildAt(i) is not { } itemView) continue;
                    foreach (var label in Descendants(itemView).OfType<TextView>())
                    {
                        if (!Equals(label.Typeface, face)) label.Typeface = face;
                    }
                }
            }

            /// <summary>
            /// NQ1/NQ2 (decided 2026-12-15): each tab's icon is a pair, the outline glyph from AppShell
            /// (nav_home, nav_calendar, nav_dues, nav_settings) and its nav_*_filled twin for the checked
            /// state. Shell loads icons asynchronously and may set plain ones after an appearance pass, so
            /// this runs after every layout and replaces only an icon that is not already a pair.
            /// </summary>
            public void ApplyIcons()
            {
                var context = _bar.Context;
                if (context?.Resources is not { } resources) return;
                var menu = _bar.Menu;
                for (var i = 0; i < menu.Size() && i < _item.Items.Count; i++)
                {
                    if (i == AppShell.AddSlot || menu.GetItem(i) is not { } menuItem || menuItem.Icon is StateListDrawable) continue;
                    if (_item.Items[i].Icon is not FileImageSource { File: { Length: > 0 } file }) continue;
                    var name = Path.GetFileNameWithoutExtension(file);
                    var outline = resources.GetIdentifier(name, "drawable", context.PackageName);
                    var filled = resources.GetIdentifier(name + "_filled", "drawable", context.PackageName);
                    if (outline == 0 || filled == 0) continue; // a missing twin keeps Shell's icon; review shows it unfilled
                    _iconSwaps[i] = _iconSwaps.GetValueOrDefault(i) + 1;
                    if (_iconSwaps[i] > MaxIconSwaps) continue;

                    var pair = new StateListDrawable();
                    pair.AddState([global::Android.Resource.Attribute.StateChecked], context.GetDrawable(filled));
                    pair.AddState([], context.GetDrawable(outline));
                    menuItem.SetIcon(pair);
                }
            }

            /// <summary>
            /// NQ4 (decided 2026-12-15): with no sliding marker, the newly chosen tab's filled icon settles
            /// from 86% to full size on the iOS curve. None on first display or with system animations off.
            /// </summary>
            private void SettleCheckedIcon()
            {
                var menu = _bar.Menu;
                var current = -1;
                for (var i = 0; i < menu.Size(); i++)
                {
                    if (menu.GetItem(i)?.IsChecked == true) { current = i; break; }
                }
                if (current == _checked) return;
                var previous = _checked;
                _checked = current;
                if (previous < 0 || current < 0 || !ValueAnimator.AreAnimatorsEnabled()) return;
                if (_bar.ChildCount == 0 || _bar.GetChildAt(0) is not ViewGroup menuView || menuView.GetChildAt(current) is not { } itemView) return;
                if (Descendants(itemView).OfType<ImageView>().FirstOrDefault() is not { } icon) return;

                var from = (float)ViewModels.MotionRules.SettleFromScale;
                icon.ScaleX = from;
                icon.ScaleY = from;
                icon.Animate()?.ScaleX(1f).ScaleY(1f).SetDuration(ViewModels.MotionRules.SettleMs)
                    .SetInterpolator(new global::Android.Views.Animations.PathInterpolator(0.32f, 0.72f, 0f, 1f)).Start();
            }

            private readonly Dictionary<string, global::Android.Graphics.Typeface?> _faces = [];

            /// <summary>The app's font files are packaged as Android assets (MauiFont); load each once.</summary>
            private global::Android.Graphics.Typeface? Face(string file)
            {
                if (_faces.TryGetValue(file, out var face)) return face;
                try { face = global::Android.Graphics.Typeface.CreateFromAsset(_bar.Context!.Assets, file); }
                catch (Java.Lang.RuntimeException) { face = null; } // missing asset: keep the system font
                return _faces[file] = face;
            }

            private static IEnumerable<AView> Descendants(AView view)
            {
                if (view is not ViewGroup group) yield break;
                for (var i = 0; i < group.ChildCount; i++)
                {
                    if (group.GetChildAt(i) is not { } child) continue;
                    yield return child;
                    foreach (var nested in Descendants(child)) yield return nested;
                }
            }
        }

        /// <summary>
        /// A FrameLayout holding the bottom bar and the Add disc. The bar keeps a 16 dp top margin inside it
        /// and the disc is pinned to the dock's top edge, so the disc rises 16 dp above the bar and overlaps
        /// its centre slot. GQ1 (decided 2026-12-15): the dock floats over the page instead of sitting below
        /// it. Shell's navigation area and the dock share a new frame, so pages scroll beneath the glass card
        /// and keep <see cref="Pages.BottomBarInset"/> clear at their end. On Android 12+ a
        /// <see cref="GlassBackdrop"/> behind the card shows the page beneath, blurred.
        /// When Shell hides the bar (editor, Details, Reminders) the dock measures to zero.
        /// </summary>
        private sealed class AddDock : FrameLayout
        {
            private readonly BottomNavigationView _bar;
            private readonly FrameLayout _disc;
            private readonly ImageView _plus;
            private readonly GradientDrawable _discShape;
            private readonly float _density;
            private GlassBackdrop? _backdrop;

            private AddDock(Context context, BottomNavigationView bar, AppShell? shell) : base(context)
            {
                _bar = bar;
                _density = context.Resources!.DisplayMetrics!.Density;
                SetClipChildren(false);
                SetClipToPadding(false);

                _discShape = new GradientDrawable();
                _discShape.SetShape(ShapeType.Oval);
                _disc = new FrameLayout(context)
                {
                    Background = _discShape,
                    // Above the Material bar's own 8 dp elevation: Android routes touches to the highest Z child,
                    // so a lower disc would lose every tap that lands inside the bar's bounds.
                    Elevation = Dp(12),
                    Clickable = true,
                    Focusable = true,
                    ContentDescription = "Add due"
                };
                _plus = new ImageView(context);
                var plusId = context.Resources.GetIdentifier("nav_add", "drawable", context.PackageName);
                if (plusId != 0) _plus.SetImageResource(plusId);
                _disc.AddView(_plus, new LayoutParams(Dp(24), Dp(24), GravityFlags.Center));
                _disc.Click += async (_, _) => { if (shell is not null) await shell.OpenAddAsync(); };
                AddView(_disc, new LayoutParams(Dp(DiscDp), Dp(DiscDp), GravityFlags.Top | GravityFlags.CenterHorizontal));
            }

            /// <summary>True when the card has a blurred backdrop (Android 12+ and the overlay frame in place).</summary>
            public bool HasBackdrop => _backdrop is not null;

            public static AddDock? Wrap(BottomNavigationView bar, AppShell? shell)
            {
                if (bar.Parent is not ViewGroup parent || parent is AddDock) return null;
                var index = parent.IndexOfChild(bar);
                var layoutParams = bar.LayoutParameters;
                var dock = new AddDock(bar.Context!, bar, shell);
                // Shell's layout is its navigation area followed by the bar. The frame takes the navigation
                // area's place and weight and stacks the dock on top of it.
                var content = index > 0 ? parent.GetChildAt(index - 1) as ViewGroup : null;
                parent.RemoveView(bar);
                // The bar sits RaiseDp below the dock top; the disc is pinned to the top edge, so it rises above the bar.
                // Side and bottom margins let the page show around the floating card.
                dock.AddView(bar, 0, new LayoutParams(ViewGroup.LayoutParams.MatchParent, ViewGroup.LayoutParams.WrapContent, GravityFlags.Bottom) { TopMargin = dock.Dp(RaiseDp) });

                if (content is not null)
                {
                    var contentIndex = parent.IndexOfChild(content);
                    var contentParams = content.LayoutParameters;
                    parent.RemoveView(content);
                    // Only the page is recorded for the blur (PageFrame); the dock is its sibling, so the
                    // backdrop never draws itself.
                    var page = new PageFrame(bar.Context!);
                    page.AddView(content, new LayoutParams(ViewGroup.LayoutParams.MatchParent, ViewGroup.LayoutParams.MatchParent));
                    var frame = new FrameLayout(bar.Context!);
                    // The page must come first. Shell places each page by finding its navigation area by view ID,
                    // and the bar's menu items reuse small IDs: the Add slot is 2, like the navigation area. With
                    // the dock first, that search found the Add slot and the whole page was drawn inside it
                    // (seen on the user's phone, 2026-12-15). The dock, added last, draws and takes taps on top.
                    frame.AddView(page, new LayoutParams(ViewGroup.LayoutParams.MatchParent, ViewGroup.LayoutParams.MatchParent));
                    frame.AddView(dock, new LayoutParams(ViewGroup.LayoutParams.MatchParent, ViewGroup.LayoutParams.WrapContent, GravityFlags.Bottom));
                    dock.TranslationZ = dock.Dp(1);
                    // Android 8–10 stop handing out window insets at the first child that consumes them, which
                    // could be the page. The frame gives both children the same insets, so the card still
                    // floats above the system navigation bar.
                    ViewCompat.SetOnApplyWindowInsetsListener(frame, new InsetsToEachChild());
                    parent.AddView(frame, contentIndex, contentParams);
                    if (OperatingSystem.IsAndroidVersionAtLeast(31))
                    {
                        dock._backdrop = new GlassBackdrop(bar.Context!, page, () => page.PageNode, bar, dock.Dp(CardRadiusDp), BlurRadiusPx(dock._density))
                        {
                            Elevation = dock.Dp(CardElevationDp)
                        };
                        dock.AddView(dock._backdrop, 0, new LayoutParams(ViewGroup.LayoutParams.MatchParent, 0, GravityFlags.Bottom));
                    }
                }
                else
                {
                    // Unexpected Shell layout: keep the dock in the bar's place, below the page, as before.
                    parent.AddView(dock, index, layoutParams);
                }

                dock.PlaceCard(0, 0, 0);
                // Replaces Material's own listener, which would pad the inside of the card with the system
                // navigation inset; the inset becomes part of the margin instead, so the card floats above it.
                ViewCompat.SetOnApplyWindowInsetsListener(bar, new InsetsToMargin(dock));
                ViewCompat.RequestApplyInsets(bar);
                return dock;
            }

            /// <summary>CSS blur(22px) is a Gaussian standard deviation of 22; Android's blur radius r maps to
            /// sigma 0.57735 r + 0.5, so the same softness needs a larger radius.</summary>
            private static float BlurRadiusPx(float density) => (22f * density - 0.5f) / 0.57735f;

            private void PlaceCard(int left, int right, int bottom)
            {
                if (_bar.LayoutParameters is not LayoutParams lp) return;
                var (l, r, b) = (Dp(CardMarginDp) + left, Dp(CardMarginDp) + right, Dp(CardMarginDp) + bottom);
                if (lp.LeftMargin == l && lp.RightMargin == r && lp.BottomMargin == b) return;
                lp.LeftMargin = l; lp.RightMargin = r; lp.BottomMargin = b;
                _bar.LayoutParameters = lp;
            }

            private sealed class InsetsToMargin(AddDock dock) : Java.Lang.Object, AndroidX.Core.View.IOnApplyWindowInsetsListener
            {
                public WindowInsetsCompat? OnApplyWindowInsets(AView? view, WindowInsetsCompat? insets)
                {
                    if (view is null || insets is null) return insets;
                    var bars = insets.GetInsets(WindowInsetsCompat.Type.SystemBars() | WindowInsetsCompat.Type.DisplayCutout());
                    view.SetPadding(view.PaddingLeft, view.PaddingTop, view.PaddingRight, 0);
                    dock.PlaceCard(bars?.Left ?? 0, bars?.Right ?? 0, bars?.Bottom ?? 0);
                    return insets;
                }
            }

            /// <summary>Hands the same window insets to every child, then reports them consumed so the frame's
            /// own dispatch does not deliver them a second time.</summary>
            private sealed class InsetsToEachChild : Java.Lang.Object, AndroidX.Core.View.IOnApplyWindowInsetsListener
            {
                public WindowInsetsCompat? OnApplyWindowInsets(AView? view, WindowInsetsCompat? insets)
                {
                    if (view is not ViewGroup group || insets is null) return insets;
                    for (var i = 0; i < group.ChildCount; i++)
                    {
                        if (group.GetChildAt(i) is { } child) ViewCompat.DispatchApplyWindowInsets(child, insets);
                    }
                    return WindowInsetsCompat.Consumed;
                }
            }

            public void ApplyColors(IShellAppearanceElement appearance)
            {
                var context = Context!;
                var accent = context.GetColor(Resource.Color.duewiseAccent);
                var onAccent = context.GetColor(Resource.Color.duewiseOnAccent);
                var ring = appearance.EffectiveTabBarBackgroundColor?.ToPlatform() ?? new global::Android.Graphics.Color(context.GetColor(Resource.Color.duewiseSurface));
                _discShape.SetColor(accent);
                _discShape.SetStroke(Dp(RingDp), ring);
                // The page shows around the floating card and, through the glass, behind it.
                SetBackgroundColor(AColor.Transparent);
                _plus.ImageTintList = global::Android.Content.Res.ColorStateList.ValueOf(new global::Android.Graphics.Color(onAccent));
                Invalidate();
            }

            protected override void OnMeasure(int widthMeasureSpec, int heightMeasureSpec)
            {
                if (_bar.Visibility == ViewStates.Gone)
                {
                    SetMeasuredDimension(MeasureSpec.GetSize(widthMeasureSpec), 0);
                    return;
                }
                base.OnMeasure(widthMeasureSpec, heightMeasureSpec);
            }

            protected override void OnLayout(bool changed, int left, int top, int right, int bottom)
            {
                if (_bar.Visibility == ViewStates.Gone)
                {
                    _disc.Layout(0, 0, 0, 0);
                    _backdrop?.Layout(0, 0, 0, 0);
                    return;
                }
                base.OnLayout(changed, left, top, right, bottom);
                // The backdrop takes exactly the card's bounds (margins follow the system insets).
                _backdrop?.Layout(_bar.Left, _bar.Top, _bar.Right, _bar.Bottom);
                // Root pages keep the whole dock clear at their end: card, raised disc and system inset.
                var height = (bottom - top) / _density;
                if (height > 0) Post(() => Pages.BottomBarInset.Report(height));
            }

            private int Dp(float dp) => (int)Math.Round(dp * _density);
        }

        /// <summary>
        /// Wraps Shell's navigation area. On Android 12+ it records the page into a RenderNode
        /// as it draws, so the glass backdrop can draw the same frame blurred without drawing the views twice
        /// (the approach of the BlurView library's BlurTarget).
        /// </summary>
        private sealed class PageFrame(Context context) : FrameLayout(context)
        {
            private global::Android.Graphics.RenderNode? _node;

            /// <summary>The page as last drawn, or null before the first hardware-accelerated frame.</summary>
            internal global::Android.Graphics.RenderNode? PageNode
                => OperatingSystem.IsAndroidVersionAtLeast(31) && _node is { HasDisplayList: true } ? _node : null;

            protected override void DispatchDraw(global::Android.Graphics.Canvas? canvas)
            {
                if (canvas is null) return;
                if (!OperatingSystem.IsAndroidVersionAtLeast(31) || !canvas.IsHardwareAccelerated)
                {
                    base.DispatchDraw(canvas);
                    return;
                }
                _node ??= new global::Android.Graphics.RenderNode("duewise-page");
                _node.SetPosition(0, 0, Width, Height);
                var recording = _node.BeginRecording();
                try
                {
                    base.DispatchDraw(recording);
                }
                finally
                {
                    _node.EndRecording();
                }
                canvas.DrawRenderNode(_node);
            }
        }
    }
}
