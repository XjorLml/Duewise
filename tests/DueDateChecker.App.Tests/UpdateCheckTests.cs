using System.Net;
using DueDateChecker.App.Services;
using DueDateChecker.App.ViewModels;
using DueDateChecker.Core.Updates;

namespace DueDateChecker.App.Tests;

// specs/update-check UC01–UC10, through a stubbed HTTP handler; no request leaves the test.
public sealed class UpdateCheckTests
{
    private const string Latest = """
        {"tag_name":"v1.0.3","draft":false,"prerelease":false,
         "html_url":"https://github.com/XjorLml/Duewise/releases/tag/v1.0.3"}
        """;

    [Fact]
    public async Task A_newer_release_shows_on_Settings_and_the_Dues_banner_and_opens_its_page()
    {
        var (service, handler, _, clock) = Create("1.0.2", Reply(HttpStatusCode.OK, Latest));
        var view = new UpdateViewModel(service, clock);
        await service.CheckAutomaticallyAsync();
        Assert.Equal(1, handler.Requests);
        Assert.True(view.IsAvailable);
        Assert.True(view.ShowsBanner);
        Assert.Equal("Duewise 1.0.3 is available", view.AvailableText);
        Assert.Equal("Duewise 1.0.3 is available.", view.StatusText);
        Assert.Equal("You have Duewise 1.0.2.", view.VersionText);
        Assert.Equal(new Uri("https://github.com/XjorLml/Duewise/releases/tag/v1.0.3"), view.ReleasePage);
    }

    [Fact]
    public async Task The_request_names_only_the_app_and_asks_GitHub_for_the_latest_release()
    {
        var (service, handler, _, _) = Create("1.0.2", Reply(HttpStatusCode.OK, Latest));
        await service.CheckNowAsync();
        var request = Assert.Single(handler.Seen);
        Assert.Equal(HttpMethod.Get, request.Method);
        Assert.Equal("https://api.github.com/repos/XjorLml/Duewise/releases/latest", request.RequestUri!.AbsoluteUri);
        Assert.Equal("Duewise/1.0.2", request.Headers.UserAgent.ToString());
        Assert.Null(request.Content);
        Assert.False(request.Headers.Contains("Authorization"));
        Assert.Contains("application/vnd.github+json", request.Headers.Accept.ToString());
    }

    [Theory]
    [InlineData("1.0.3")]
    [InlineData("1.0.10")]
    public async Task The_same_or_a_newer_installed_version_is_up_to_date(string installed)
    {
        var (service, _, _, clock) = Create(installed, Reply(HttpStatusCode.OK, Latest));
        var view = new UpdateViewModel(service, clock);
        Assert.Equal(UpdateCheckOutcome.UpToDate, await service.CheckNowAsync());
        Assert.False(view.IsAvailable);
        Assert.False(view.ShowsBanner);
        Assert.Null(view.ReleasePage);
        Assert.Equal("Up to date. Last checked 15 Dec 2026, 09:00 Manila.", view.StatusText);
    }

    [Theory]
    [InlineData(HttpStatusCode.NotFound, "")]
    [InlineData(HttpStatusCode.Forbidden, """{"message":"API rate limit exceeded"}""")]
    [InlineData(HttpStatusCode.TooManyRequests, "")]
    [InlineData(HttpStatusCode.InternalServerError, "")]
    [InlineData(HttpStatusCode.OK, "<html>captive portal</html>")]
    [InlineData(HttpStatusCode.OK, """{"tag_name":"v1.0.3","html_url":"https://evil.example/releases/tag/v1.0.3"}""")]
    public async Task A_failed_automatic_check_shows_nothing_and_keeps_what_was_known(HttpStatusCode status, string body)
    {
        var (service, _, storage, clock) = Create("1.0.2", Reply(status, body));
        var view = new UpdateViewModel(service, clock);
        await service.CheckAutomaticallyAsync();
        Assert.Null(service.State.Latest);
        Assert.False(view.ShowsBanner);
        Assert.Equal("Not checked yet.", view.StatusText);
        Assert.Equal(clock.GetUtcNow(), storage.Saved!.LastAttemptUtc); // UC06: a failure also waits a day
        Assert.Null(storage.Saved.LastSuccessUtc);
    }

    [Fact]
    public async Task No_connection_or_a_timeout_never_throws_and_only_Check_now_reports_it()
    {
        var (service, _, _, clock) = Create("1.0.2", _ => throw new HttpRequestException("No route to host"));
        var view = new UpdateViewModel(service, clock);
        await service.CheckAutomaticallyAsync();
        Assert.Equal("Not checked yet.", view.StatusText);
        await view.CheckNowCommand.ExecuteAsync(null);
        Assert.Equal("Couldn't check for updates. Try again later.", view.StatusText);

        var (slow, _, _, _) = Create("1.0.2", _ => throw new TaskCanceledException("Timed out"));
        Assert.Equal(UpdateCheckOutcome.Failed, await slow.CheckNowAsync());
    }

    [Fact]
    public async Task A_previously_found_release_survives_a_later_failure()
    {
        var replies = new Queue<Func<HttpRequestMessage, HttpResponseMessage>>([Reply(HttpStatusCode.OK, Latest), Reply(HttpStatusCode.ServiceUnavailable, "")]);
        var (service, _, _, clock) = Create("1.0.2", request => replies.Dequeue()(request));
        await service.CheckNowAsync();
        clock.Advance(TimeSpan.FromDays(1));
        await service.CheckAutomaticallyAsync();
        Assert.Equal("1.0.3", service.State.Latest!.Version.ToString());
        Assert.True(new UpdateViewModel(service, clock).ShowsBanner);
    }

    [Fact]
    public async Task Automatic_checks_wait_a_day_and_Check_now_does_not()
    {
        var (service, handler, _, clock) = Create("1.0.2", Reply(HttpStatusCode.OK, Latest));
        await service.CheckAutomaticallyAsync();
        await service.CheckAutomaticallyAsync();
        clock.Advance(TimeSpan.FromHours(23));
        await service.CheckAutomaticallyAsync();
        Assert.Equal(1, handler.Requests);
        await service.CheckNowAsync();
        Assert.Equal(2, handler.Requests);
        clock.Advance(TimeSpan.FromHours(24));
        await service.CheckAutomaticallyAsync();
        Assert.Equal(3, handler.Requests);
    }

    [Fact]
    public async Task Only_one_check_runs_at_a_time()
    {
        var release = new TaskCompletionSource<HttpResponseMessage>();
        var handler = new StubHandler(_ => release.Task);
        var service = new UpdateCheckService(new HttpClient(handler), new MemoryStorage(), new Clock(), "1.0.2");
        var first = service.CheckNowAsync();
        var second = service.CheckNowAsync();
        var automatic = service.CheckAutomaticallyAsync();
        Assert.True(service.IsChecking);
        release.SetResult(Reply(HttpStatusCode.OK, Latest)(new HttpRequestMessage()));
        await Task.WhenAll(first, second, automatic);
        Assert.Same(first, second);
        Assert.Equal(1, handler.Requests);
        Assert.False(service.IsChecking);
    }

    [Fact]
    public async Task Not_now_hides_the_banner_for_that_version_only()
    {
        var latest = Latest;
        var (service, _, storage, clock) = Create("1.0.2", _ => Reply(HttpStatusCode.OK, latest)(new HttpRequestMessage()));
        var view = new UpdateViewModel(service, clock);
        await service.CheckNowAsync();
        view.DismissCommand.Execute(null);
        Assert.False(view.ShowsBanner);
        Assert.True(view.IsAvailable); // Settings still offers it (UC04)
        Assert.Equal("1.0.3", storage.Saved!.Dismissed.ToString());

        latest = Latest.Replace("1.0.3", "1.0.4");
        await service.CheckNowAsync();
        Assert.True(view.ShowsBanner);
        Assert.Equal("Duewise 1.0.4 is available", view.AvailableText);
    }

    [Fact]
    public async Task Turning_automatic_checks_off_stops_requests_and_hides_the_banner_but_Check_now_still_works()
    {
        var (service, handler, storage, clock) = Create("1.0.2", Reply(HttpStatusCode.OK, Latest));
        var view = new UpdateViewModel(service, clock);
        Assert.True(view.AutomaticChecks); // UQ1 A: on by default
        await service.CheckNowAsync();
        view.AutomaticChecks = false;
        Assert.False(storage.Saved!.AutomaticChecks);
        Assert.False(view.ShowsBanner);
        clock.Advance(TimeSpan.FromDays(2));
        await service.CheckAutomaticallyAsync();
        Assert.Equal(1, handler.Requests);
        await view.CheckNowCommand.ExecuteAsync(null);
        Assert.Equal(2, handler.Requests);
        Assert.True(view.IsAvailable);
    }

    [Fact]
    public async Task A_development_build_skips_automatic_checks_and_never_shows_the_banner()
    {
        var (service, handler, _, clock) = Create("1.0", Reply(HttpStatusCode.OK, Latest));
        var view = new UpdateViewModel(service, clock);
        Assert.Equal("Development build (1.0). Automatic checks are off for this build.", view.VersionText);
        await service.CheckAutomaticallyAsync();
        Assert.Equal(0, handler.Requests);
        await view.CheckNowCommand.ExecuteAsync(null);
        Assert.Equal(1, handler.Requests);
        Assert.False(view.ShowsBanner);
        Assert.Equal("The latest release is Duewise 1.0.3. Last checked 15 Dec 2026, 09:00 Manila.", view.StatusText);
        Assert.Equal("Duewise/dev", Assert.Single(handler.Seen).Headers.UserAgent.ToString());
    }

    [Fact]
    public async Task Unreadable_or_failing_storage_never_blocks_a_check()
    {
        var storage = new MemoryStorage { FailReads = true, FailWrites = true };
        var handler = new StubHandler(request => Task.FromResult(Reply(HttpStatusCode.OK, Latest)(request)));
        var service = new UpdateCheckService(new HttpClient(handler), storage, new Clock(), "1.0.2");
        Assert.Equal(new UpdateCheckState(), service.State);
        Assert.Equal(UpdateCheckOutcome.Available, await service.CheckNowAsync());
        Assert.True(service.State.ShowsBanner(service.Installed));
    }

    [Fact]
    public async Task A_reply_too_large_to_be_a_release_is_ignored()
    {
        var huge = "{\"tag_name\":\"v1.0.3\",\"body\":\"" + new string('x', UpdateCheckService.MaxReplyBytes) + "\"}";
        var (service, _, _, _) = Create("1.0.2", Reply(HttpStatusCode.OK, huge));
        Assert.Equal(UpdateCheckOutcome.Failed, await service.CheckNowAsync());
    }

    private static (UpdateCheckService Service, StubHandler Handler, MemoryStorage Storage, Clock Clock) Create(
        string installed, Func<HttpRequestMessage, HttpResponseMessage> reply)
    {
        var handler = new StubHandler(request => Task.FromResult(reply(request)));
        var storage = new MemoryStorage();
        var clock = new Clock();
        return (new UpdateCheckService(new HttpClient(handler), storage, clock, installed), handler, storage, clock);
    }

    private static Func<HttpRequestMessage, HttpResponseMessage> Reply(HttpStatusCode status, string body)
        => _ => new HttpResponseMessage(status) { Content = new StringContent(body) };

    private sealed class StubHandler(Func<HttpRequestMessage, Task<HttpResponseMessage>> reply) : HttpMessageHandler
    {
        public List<HttpRequestMessage> Seen { get; } = [];
        public int Requests => Seen.Count;

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Seen.Add(request);
            return reply(request);
        }
    }

    private sealed class MemoryStorage : IUpdateStateStorage
    {
        public UpdateCheckState? Saved { get; private set; }
        public bool FailReads { get; init; }
        public bool FailWrites { get; init; }

        public UpdateCheckState Read() => FailReads ? throw new IOException("unreadable") : Saved ?? new();

        public void Write(UpdateCheckState state)
        {
            if (FailWrites) throw new IOException("read-only");
            Saved = state;
        }
    }

    private sealed class Clock : TimeProvider
    {
        private DateTimeOffset _now = new(2026, 12, 15, 1, 0, 0, TimeSpan.Zero); // 09:00 in Manila
        public override DateTimeOffset GetUtcNow() => _now;
        public void Advance(TimeSpan by) => _now += by;
    }
}
