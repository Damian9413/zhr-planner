using System.Text;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Tests;

public class AttachmentRulesTests
{
    [Theory]
    [InlineData("%PDF-1.7 rest of the file", true)]
    [InlineData("%PDF", false)]
    [InlineData("<html>%PDF-1.7", false)]
    [InlineData("", false)]
    public void LooksLikePdf_ChecksTheFirstBytes(string content, bool expected)
    {
        Assert.Equal(expected, AttachmentRules.LooksLikePdf(Encoding.ASCII.GetBytes(content)));
    }

    [Theory]
    [InlineData("plan.pdf", true)]
    [InlineData("PLAN.PDF", true)]
    [InlineData("plan.pdf.exe", false)]
    [InlineData("plan", false)]
    public void HasPdfName_NeedsThePdfExtension(string fileName, bool expected)
    {
        Assert.Equal(expected, AttachmentRules.HasPdfName(fileName));
    }

    [Theory]
    [InlineData(0, false)]
    [InlineData(1, true)]
    [InlineData(AttachmentRules.MaxBytes, true)]
    [InlineData(AttachmentRules.MaxBytes + 1, false)]
    public void FitsSize_AllowsUpToTheLimit(long sizeBytes, bool expected)
    {
        Assert.Equal(expected, AttachmentRules.FitsSize(sizeBytes));
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(AttachmentRules.MaxPerActivity - 1, true)]
    [InlineData(AttachmentRules.MaxPerActivity, false)]
    public void HasRoom_StopsAtTheLimit(int attachedCount, bool expected)
    {
        Assert.Equal(expected, AttachmentRules.HasRoom(attachedCount));
    }

    [Theory]
    [InlineData("plan.pdf", "plan.pdf")]
    [InlineData("../../etc/plan.pdf", "plan.pdf")]
    [InlineData(@"C:\Users\druh\plan.pdf", "plan.pdf")]
    [InlineData("  plan.pdf ", "plan.pdf")]
    public void CleanName_KeepsOnlyTheFileName(string fileName, string expected)
    {
        Assert.Equal(expected, AttachmentRules.CleanName(fileName));
    }
}
