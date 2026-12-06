namespace ZHRPlanner.Api.Domain.Rules;

public static class MaterialRules
{
    public const int MaxFilesPerPlan = 20;

    private static readonly byte[] JpegStart = [0xFF, 0xD8, 0xFF];
    private static readonly byte[] PngStart = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

    // only web links, so a javascript: link can never run in the browser
    public static bool IsWebLink(string? url)
    {
        return Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
    }

    // the extension and the first bytes must agree, null means the file is not allowed
    public static string? FileContentType(string fileName, ReadOnlySpan<byte> content)
    {
        return Path.GetExtension(fileName).ToLowerInvariant() switch
        {
            ".pdf" when AttachmentRules.LooksLikePdf(content) => "application/pdf",
            ".jpg" or ".jpeg" when content.StartsWith(JpegStart) => "image/jpeg",
            ".png" when content.StartsWith(PngStart) => "image/png",
            _ => null
        };
    }

    public static bool HasRoomForFile(int fileCount)
    {
        return fileCount < MaxFilesPerPlan;
    }
}
