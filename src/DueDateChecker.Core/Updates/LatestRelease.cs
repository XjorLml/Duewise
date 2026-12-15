using System.Text.Json;

namespace DueDateChecker.Core.Updates;

/// <summary>
/// The newest published release, read from GitHub's "latest release" reply (specs/update-check UC02, UC08).
/// Only the version and the release page are kept; nothing else in the reply is stored or logged.
/// </summary>
public sealed record LatestRelease(ReleaseVersion Version, Uri Page)
{
    /// <summary>The account that publishes the app's releases (GR08–GR13).</summary>
    public const string Owner = "XjorLml";

    /// <summary>
    /// The repository's current name. It was renamed from <c>due-date-checker</c> (GitHub redirects the old API
    /// address, but release pages carry the new name), which is why <see cref="TrustedPage"/> accepts any of the
    /// owner's repositories.
    /// </summary>
    public const string Repository = Owner + "/Duewise";

    public static readonly Uri LatestReleaseEndpoint = new($"https://api.github.com/repos/{Repository}/releases/latest");

    /// <summary>
    /// Reads <c>tag_name</c> and <c>html_url</c>. Returns null for anything that can't be read or used: bad
    /// JSON, a tag that isn't <c>vX.Y.Z</c>, a draft or prerelease, or a page outside this repository's releases.
    /// </summary>
    public static LatestRelease? Parse(string json)
    {
        try
        {
            // JsonDocument needs no reflection metadata, so trimmed Release builds read it safely.
            using var document = JsonDocument.Parse(json);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object) return null;
            if (IsTrue(root, "draft") || IsTrue(root, "prerelease")) return null;
            if (!ReleaseVersion.TryParse(StringOf(root, "tag_name"), out var version)) return null;
            var page = TrustedPage(StringOf(root, "html_url"));
            return page is null ? null : new(version, page);
        }
        catch (JsonException)
        {
            return null;
        }
    }

    /// <summary>
    /// The address as a URI only when it is an https release page of one of <see cref="Owner"/>'s repositories
    /// on github.com (<c>/Owner/repo/releases/…</c>), so the app never opens an address it did not expect, and a
    /// renamed repository keeps working. Also re-checks addresses read back from storage.
    /// </summary>
    public static Uri? TrustedPage(string? address)
    {
        if (!Uri.TryCreate(address, UriKind.Absolute, out var uri)) return null;
        // AbsolutePath is normalized, so "/../" cannot climb out of the owner's path.
        var segments = uri.AbsolutePath.Split('/');
        var trusted = uri.Scheme == Uri.UriSchemeHttps
            && string.Equals(uri.Host, "github.com", StringComparison.OrdinalIgnoreCase)
            && uri.IsDefaultPort
            && string.IsNullOrEmpty(uri.UserInfo)
            && segments.Length >= 5 && segments[0].Length == 0
            && string.Equals(segments[1], Owner, StringComparison.OrdinalIgnoreCase)
            && segments[2].Length > 0
            && segments[3] == "releases"
            && segments[4].Length > 0;
        return trusted ? uri : null;
    }

    private static string? StringOf(JsonElement root, string name)
        => root.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;

    private static bool IsTrue(JsonElement root, string name)
        => root.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.True;
}
