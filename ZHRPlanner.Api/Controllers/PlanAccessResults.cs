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

        return null;
    }
}
