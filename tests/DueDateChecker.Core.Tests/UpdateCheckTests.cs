using DueDateChecker.Core.Updates;

namespace DueDateChecker.Core.Tests;

// specs/update-check UC02, UC06–UC09.
public sealed class UpdateCheckTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 15, 1, 0, 0, TimeSpan.Zero);
    private static readonly Uri Page = new("https://github.com/XjorLml/Duewise/releases/tag/v1.0.3");
    private static ReleaseVersion V(string text) => ReleaseVersion.TryParse(text, out var v) ? v : throw new ArgumentException(text);

    [Theory]
    [InlineData("1.0.2", 1, 0, 2)]
    [InlineData("v1.0.2", 1, 0, 2)]
    [InlineData("v10.20.300", 10, 20, 300)]
    public void Parses_release_versions_with_or_without_v(string text, int major, int minor, int patch)
    {
        Assert.True(ReleaseVersion.TryParse(text, out var version));
        Assert.Equal(new ReleaseVersion(major, minor, patch), version);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("1.0")] // the project default of a local or Debug build (UC09)
    [InlineData("1.0.2.1")]
    [InlineData("V1.0.2")]
    [InlineData("vv1.0.2")]
    [InlineData("1.0.x")]
    [InlineData("1..2")]
    [InlineData("+1.0.2")]
    [InlineData(" 1.0.2")]
    [InlineData("1.0.2-beta")]
    [InlineData("99999999999.0.0")]
    public void Refuses_anything_else(string? text) => Assert.False(ReleaseVersion.TryParse(text, out _));

    [Fact]
    public void Compares_by_number_not_text()
    {
        Assert.True(V("1.0.10") > V("1.0.9"));
        Assert.True(V("1.10.0") > V("1.9.99"));
        Assert.True(V("2.0.0") > V("1.999.999"));
        Assert.Equal(V("v1.0.2"), V("1.0.2"));
        Assert.Equal("1.0.10", V("v1.0.10").ToString());
    }

    [Fact]
    public void Asks_the_repository_under_its_current_name()
        => Assert.Equal("https://api.github.com/repos/XjorLml/Duewise/releases/latest", LatestRelease.LatestReleaseEndpoint.AbsoluteUri);

    [Fact]
    public void Reads_the_tag_and_page_of_a_published_release()
    {
        // The fields GitHub returned for the live latest release on 2026-12-15 (agent-observed), plus a newer tag.
        var release = LatestRelease.Parse("""
            {"tag_name":"v1.0.3","name":"Duewise 1.0.3","draft":false,"prerelease":false,
             "html_url":"https://github.com/XjorLml/Duewise/releases/tag/v1.0.3","body":"Changes","assets":[]}
            """);
        Assert.NotNull(release);
        Assert.Equal(V("1.0.3"), release.Version);
        Assert.Equal(Page, release.Page);
    }

    [Theory]
    [InlineData("not json")]
    [InlineData("[]")]
    [InlineData("""{"html_url":"https://github.com/XjorLml/Duewise/releases/tag/v1.0.3"}""")]
    [InlineData("""{"tag_name":"latest","html_url":"https://github.com/XjorLml/Duewise/releases/tag/latest"}""")]
    [InlineData("""{"tag_name":"v1.0.3"}""")]
    [InlineData("""{"tag_name":"v1.0.3","draft":true,"html_url":"https://github.com/XjorLml/Duewise/releases/tag/v1.0.3"}""")]
    [InlineData("""{"tag_name":"v1.0.3","prerelease":true,"html_url":"https://github.com/XjorLml/Duewise/releases/tag/v1.0.3"}""")]
    [InlineData("""{"tag_name":"v1.0.3","html_url":"https://evil.example/XjorLml/Duewise/releases/tag/v1.0.3"}""")]
    public void Ignores_replies_it_cannot_use(string json) => Assert.Null(LatestRelease.Parse(json));

    [Theory]
    [InlineData("https://github.com/XjorLml/Duewise/releases/tag/v1.0.3", true)]
    [InlineData("https://github.com/XjorLml/due-date-checker/releases/tag/v1.0.3", true)] // the name before the rename
    [InlineData("https://GitHub.com/xjorlml/duewise/releases/tag/v1.0.3", true)]
    [InlineData("http://github.com/XjorLml/Duewise/releases/tag/v1.0.3", false)]
    [InlineData("https://github.com:8443/XjorLml/Duewise/releases/tag/v1.0.3", false)]
    [InlineData("https://user@github.com/XjorLml/Duewise/releases/tag/v1.0.3", false)]
    [InlineData("https://github.com.evil.example/XjorLml/Duewise/releases/tag/v1.0.3", false)]
    [InlineData("https://github.com/someone-else/Duewise/releases/tag/v1.0.3", false)]
    [InlineData("https://github.com/XjorLmlx/Duewise/releases/tag/v1.0.3", false)]
    [InlineData("https://github.com/XjorLml/Duewise/releases/", false)]
    [InlineData("https://github.com/XjorLml/Duewise/releases", false)]
    [InlineData("https://github.com/XjorLml//releases/tag/v1.0.3", false)]
    [InlineData("https://github.com/XjorLml/Duewise/blob/main/README.md", false)]
    [InlineData("https://github.com/XjorLml/Duewise/releases/../../../evil/x/releases/y", false)]
    [InlineData("intent://github.com/XjorLml/Duewise/releases/tag/v1", false)]
    [InlineData("/XjorLml/Duewise/releases/tag/v1.0.3", false)]
    [InlineData(null, false)]
    public void Opens_only_the_owners_release_pages(string? address, bool trusted)
        => Assert.Equal(trusted, LatestRelease.TrustedPage(address) is not null);

    [Fact]
    public void Automatic_check_runs_at_most_once_a_day_in_a_release_build_with_the_switch_on()
    {
        var installed = V("1.0.2");
        Assert.True(new UpdateCheckState().IsAutomaticCheckDue(installed, Now));
        var checkedRecently = new UpdateCheckState(LastAttemptUtc: Now.AddHours(-23));
        Assert.False(checkedRecently.IsAutomaticCheckDue(installed, Now));
        Assert.True(checkedRecently.IsAutomaticCheckDue(installed, Now.AddHours(1)));
        Assert.True(new UpdateCheckState(LastAttemptUtc: Now.AddDays(3)).IsAutomaticCheckDue(installed, Now)); // clock moved back
        Assert.False(new UpdateCheckState(AutomaticChecks: false).IsAutomaticCheckDue(installed, Now));
        Assert.False(new UpdateCheckState().IsAutomaticCheckDue(null, Now)); // development build
    }

    [Fact]
    public void Banner_shows_a_newer_version_until_dismissed_and_only_with_the_switch_on()
    {
        var installed = V("1.0.2");
        var found = new UpdateCheckState(Latest: new(V("1.0.3"), Page));
        Assert.True(found.IsUpdateAvailable(installed));
        Assert.True(found.ShowsBanner(installed));
        Assert.False((found with { Dismissed = V("1.0.3") }).ShowsBanner(installed));
        Assert.True((found with { Dismissed = V("1.0.2") }).ShowsBanner(installed)); // dismissed an older offer
        Assert.False((found with { AutomaticChecks = false }).ShowsBanner(installed));
        Assert.True((found with { AutomaticChecks = false }).IsUpdateAvailable(installed)); // Settings still says so
        Assert.False(found.IsUpdateAvailable(V("1.0.3")));
        Assert.False(found.IsUpdateAvailable(V("1.1.0")));
        Assert.False(found.ShowsBanner(null));
        Assert.False(new UpdateCheckState().ShowsBanner(installed));
    }
}
