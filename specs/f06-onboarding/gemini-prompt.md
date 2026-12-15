# Gemini prompt: onboarding look

> **Used 2026-12-15.** The user ran Prompt A and supplied four screen mockups. Their illustrations are now the heroes in the app and the prototype ([OD9](spec.md#decisions)). Prompt B remains the way to get dark-theme and higher-resolution versions.

Part of [F06 onboarding](spec.md). These prompts start the illustration asset task the spec leaves out (OD5). They describe the screens as built in [OnboardingPage.xaml](../../src/DueDateChecker.App/Pages/OnboardingPage.xaml), so a result can be compared with the app and its illustrations dropped into the existing hero panel. Gemini's images are concepts, like the [asset-refresh](../asset-refresh/spec.md) logo concepts: nothing here changes DESIGN, and an illustration ships only after it is chosen and added in its own change.

**How to use:**
- Use a Gemini model that generates images.
- Send Prompt A first to see all four screens together, then Prompt B once per step for the hero art.
- Send the style block with every Prompt B request, so all four illustrations match.
- Attach `src/DueDateChecker.App/Resources/Images/brand_mark.svg`, exported as PNG, as a style reference when you can.

---

## Prompt A: four-screen mockup board

```text
Design a high-fidelity mockup board of a 4-step onboarding flow for "Duewise", an Android app that tracks bills and due dates for people in the Philippines. Show the four phone screens side by side, in order, on a plain #E9ECE4 board. Each screen is a modern Android phone in portrait, 360×800 dp (render each at 1080×2400 px), with a thin status bar at the top and a gesture bar at the bottom. Flat, calm, premium fintech style. No device frame shadows, no people, no stock photos, no gradients, no glassmorphism, no confetti.

Visual system (light theme), use exactly:
- Canvas background #F8F9F5. Hero panel fill #EAF1D8. Primary (deep ink green) #253C20, white text on it. Lime accent #D9F27E. Coral #E85D5D, used only as one small dot marking a due date. Completed green #166534, only on a "done" check.
- Main text #18201E. Secondary text #53605B. Inactive dots #848E88. Hairline borders #C9D0CC.
- One font family: Plus Jakarta Sans. Heading 26 sp bold, line height 32. Body 16 sp regular, line height 24. Buttons 16 sp semibold. "Skip" 14 sp semibold.
- Corner radius 14 dp on the hero panel and buttons. Side margins 20 dp. No drop shadows except a very soft contact shadow under the 3D illustration.

Layout of every screen, top to bottom:
1. Top bar, 48 dp tall. On the left, the brand mark at 28 dp: a deep green #253C20 rounded square holding a white calendar outline with two binding rings, a small check on the left and a coral dot where a date would be. Beside it, the lowercase wordmark "duewise" in bold #18201E. On the right, the text button "Skip" in #253C20. Screen 4 has no Skip.
2. 12 dp below: the hero panel, full content width (320 dp) × 240 dp, fill #EAF1D8, radius 14. Centered in it is a soft 3D clay illustration (described per screen below), about 180 dp tall, with no text or numbers in it.
3. 24 dp below: the heading, centered, #18201E.
4. 12 dp below: the body text, centered, #53605B, at most 3 lines.
5. Pinned to the bottom: a row of 4 step dots, centered, 8 dp apart. Inactive dots are 8 dp circles in #848E88; the current one is a 24×8 dp pill in #253C20. 16 dp below the dots is the button row, 48 dp tall. Screens 2–4 have a "Back" secondary button on the left (white fill, 1 dp #C9D0CC border, #18201E text, about 96 dp wide), then a 12 dp gap and a primary button filling the rest of the width (fill #253C20, white text). Screen 1 has only the primary button, full width.

Screen 1 (current dot 1, primary button "Next"):
- Illustration: a chunky 3D calendar page with deep green binding rings, a lime header strip, a small check and one coral dot on a single date.
- Heading: "Every due date in one place"
- Body: "Bills, subscriptions and tasks, each with its date and amount. Saved on this phone, with no account to create."

Screen 2 (current dot 2, buttons "Back" and "Next"):
- Illustration: three small 3D cards fanned out. A receipt with a zigzag bottom edge (a bill), a rounded square with a check (a task), and a cube-like hexagon box (a subscription). Lines instead of text.
- Heading: "Add a due in a few taps"
- Body: "Tap + in the bar, then enter a title, amount and date. Pick a category, and let bills that come back repeat on their own."

Screen 3 (current dot 3, buttons "Back" and "Next"):
- Illustration: a rounded 3D notification bell in deep green with a lime clapper, and a small round clock face leaning against it. Calm, not ringing loudly: at most two short motion arcs.
- Heading: "Reminders when you want them"
- Body: "Reminders start off. Turn them on in Settings for a nudge the day before and on the due date. Android may deliver them a little late."

Screen 4 (current dot 4, buttons "Back" and "Get started", no Skip):
- Illustration: a thick 3D progress ring about three-quarters filled with lime #D9F27E on a pale track, with a bold check in completed green #166534 in the centre.
- Heading: "See what's due and what's paid"
- Body: "Today shows what you owe before your next payday, and Calendar shows each day's dues. Mark a due paid once you've paid it."

Typeset all text exactly as written above: no extra words, no lorem ipsum, no title above the board, no annotations. Keep generous whitespace and identical layout positions on all four screens, so only the illustration, text, dots and buttons change.
```

**Dark-theme variant.** Append this to Prompt A:

```text
Now render the same four screens in dark theme. Canvas #111710, hero panel #26341E, main text #F4F5F3, secondary text #B8C3BE, inactive dots #64716B. The primary button and current dot are lime #D9F27E, with #203019 text on the button. The Back button has fill #1C251A, a #64716B border and #F4F5F3 text. The brand mark shows only the white calendar glyph with the coral dot, without the green square. Illustrations keep their colors but sit on #26341E.
```

---

## Prompt B: hero illustrations, one per step

**Shared style block.** Paste it before each step's line:

```text
A single 3D clay-style illustration for a mobile app's onboarding hero, centred on a plain solid #EAF1D8 background that fills the whole image (no border, no vignette, no floor or horizon line). Output 1280×960 px (4:3), with the object filling about 70 % of the height and a safe margin on every side.
Rendering: soft matte clay, roughness about 0.3, a gentle clearcoat; small bevels on every edge. Three-quarter view rotated about 30°, camera elevated about 45°. A large soft key light from the top left, a weak fill light from the front right, and soft ambient occlusion in creases. One soft contact shadow directly below the object, low opacity (about 16 %).
Palette only: deep ink green #253C20 for main bodies, lime #D9F27E for highlights and accents, off-white #F8F9F5 for paper surfaces, coral #E85D5D on at most 8 % of the image area, and completed green #166534 only for a "done" check. No other hues.
No text, letters, numbers, currency symbols, logos, hands, people or faces. No gradients in the background, no sparkles, no confetti, no glow.
```

**Per-step lines:**

1. `Subject: a chunky desk-calendar page with two deep-green binding rings at the top, a lime header strip, a grid of soft rounded date tiles drawn as simple shapes without numbers, a small check mark on the left, and exactly one coral dot sitting on one date tile.`
2. `Subject: three small rounded cards fanned out and slightly overlapping. On the left, an off-white receipt with a zigzag bottom edge and three short green lines. In the middle, a deep-green rounded square holding a lime check. On the right, a lime hexagonal box with its top face showing. They stand upright and touch at their bases.`
3. `Subject: a rounded deep-green notification bell with a lime clapper and a lime band near its rim. A small off-white round clock face with two green hands leans against its right side. Two short curved motion marks sit beside the bell on one side only.`
4. `Subject: a thick rounded progress ring standing upright, its pale off-white track three-quarters filled with a lime arc that ends in a rounded cap. In its centre floats a bold, rounded check mark in completed green #166534.`

**Dark-theme versions.** Repeat each request with the background changed to `#26341E` and the off-white parts kept light. The panel colour then matches the dark theme's hero panel.

---

## Checking what comes back

Before an illustration becomes an asset, in a later change:
- **Text and size:** no stray text or numbers, and it still reads at 180 dp tall on a phone.
- **Colour:** coral appears only as the due-date dot and covers 8 % of the area or less. Green appears only on a completed check.
- **Background:** exactly #EAF1D8 or #26341E, so it blends into the panel. Otherwise remove it and export with transparency.
- **Export:** WebP at 2× and 3× (DESIGN §6 3D hero recipe). Since OD9 the shipped pictures are 768×576 PNG at a 384×288 dp base; a replacement keeps that 4:3 shape and file name.
- **Layout and copy:** compare Prompt A's board with the built page. Where they differ, the built layout and the [OB07](spec.md#acceptance-scenarios) copy govern unless a new decision changes them.
