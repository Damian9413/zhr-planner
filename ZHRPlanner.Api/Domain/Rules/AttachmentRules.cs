namespace ZHRPlanner.Api.Domain.Rules;

public static class AttachmentRules
{
    public const int MaxBytes = 5 * 1024 * 1024;
    public const int MaxPerActivity = 10;
    public const int MaxNameLength = 200;

    private static readonly byte[] PdfStart = "%PDF-"u8.ToArray();

    // the browser sends any content type, so the first bytes decide
    public static bool LooksLikePdf(ReadOnlySpan<byte> content)
    {
        return content.StartsWith(PdfStart);
    }

    public static bool HasPdfName(string fileName)
    {
        return fileName.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase);
    }

    public static bool FitsSize(long sizeBytes)
    {
        return sizeBytes is > 0 and <= MaxBytes;
    }

    public static bool HasRoom(int attachedCount)
    {
        return attachedCount < MaxPerActivity;
    }

    // only the name is kept, a path from the client is dropped
    public static string CleanName(string fileName)
    {
        return Path.GetFileName(fileName.Replace('\\', '/')).Trim();
    }
}
