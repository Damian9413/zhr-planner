using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Services;

// checks shared by activity files and plan materials
public static class UploadedFiles
{
    // room for the multipart headers on top of the file
    public const int MaxRequestBytes = AttachmentRules.MaxBytes + 64 * 1024;

    // null means the name and the size are fine
    public static string? NameOrSizeProblem(string fileName, long sizeBytes)
    {
        if (fileName.Length == 0 || fileName.Length > AttachmentRules.MaxNameLength)
            return $"The file name must have 1 to {AttachmentRules.MaxNameLength} characters.";
        if (!AttachmentRules.FitsSize(sizeBytes))
            return $"The file must have up to {AttachmentRules.MaxBytes / 1024 / 1024} MB.";
        return null;
    }

    public static async Task<byte[]> ReadAsync(IFormFile file)
    {
        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        return memory.ToArray();
    }
}
