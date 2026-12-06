using System.Text;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Tests;

public class MaterialRulesTests
{
    private static readonly byte[] Png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00];
    private static readonly byte[] Jpeg = [0xFF, 0xD8, 0xFF, 0xE0, 0x00];
    private static readonly byte[] Pdf = Encoding.ASCII.GetBytes("%PDF-1.7");

    [Theory]
    [InlineData("https://zhr.pl/regulamin", true)]
    [InlineData("http://example.com", true)]
    [InlineData("javascript:alert(1)", false)]
    [InlineData("ftp://example.com/file", false)]
    [InlineData("zhr.pl", false)]
    [InlineData(null, false)]
    public void IsWebLink_AllowsOnlyHttpAndHttps(string? url, bool expected)
    {
        Assert.Equal(expected, MaterialRules.IsWebLink(url));
    }

    [Fact]
    public void FileContentType_ReadsPdfJpgAndPng()
    {
        Assert.Equal("application/pdf", MaterialRules.FileContentType("plan.pdf", Pdf));
        Assert.Equal("image/jpeg", MaterialRules.FileContentType("photo.JPG", Jpeg));
        Assert.Equal("image/jpeg", MaterialRules.FileContentType("photo.jpeg", Jpeg));
        Assert.Equal("image/png", MaterialRules.FileContentType("map.png", Png));
    }

    [Fact]
    public void FileContentType_NeedsTheNameAndTheBytesToAgree()
    {
        Assert.Null(MaterialRules.FileContentType("map.png", Pdf));
        Assert.Null(MaterialRules.FileContentType("plan.pdf", Png));
        Assert.Null(MaterialRules.FileContentType("script.exe", Png));
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(MaterialRules.MaxFilesPerPlan - 1, true)]
    [InlineData(MaterialRules.MaxFilesPerPlan, false)]
    public void HasRoomForFile_StopsAtTheLimit(int fileCount, bool expected)
    {
        Assert.Equal(expected, MaterialRules.HasRoomForFile(fileCount));
    }
}
