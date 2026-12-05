using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

public static class PlanAccessResults
{
    public static ActionResult? WhenReading(PlanPermission permission)
    {
        if (permission is PlanPermission.Missing or PlanPermission.Hidden)
            return new NotFoundResult();

        return null;
    }

    public static ActionResult? WhenWriting(PlanPermission permission)
    {
        var reading = WhenReading(permission);
        if (reading is not null)
            return reading;

        if (permission == PlanPermission.ReadOnly)
            return new StatusCodeResult(StatusCodes.Status403Forbidden);

        if (permission == PlanPermission.Locked)
        {
            return new ObjectResult(new ProblemDetails
            {
                Status = StatusCodes.Status409Conflict,
                Title = "Conflict",
                Detail = "plan is submitted or approved, editing is locked"
            })
            {
                StatusCode = StatusCodes.Status409Conflict
            };
        }

        return null;
    }

    public static async Task<ActionResult?> Reading(this PlanAccess access, ClaimsPrincipal principal, int workPlanId)
    {
        var permission = await access.ForPlanAsync(CurrentUser.From(principal), workPlanId);
        return WhenReading(permission);
    }

    public static async Task<ActionResult?> Writing(this PlanAccess access, ClaimsPrincipal principal, int workPlanId)
    {
        var permission = await access.ForPlanAsync(CurrentUser.From(principal), workPlanId);
        return WhenWriting(permission);
    }
}
