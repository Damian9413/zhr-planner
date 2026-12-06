namespace ZHRPlanner.Api.Domain.Rules;

public static class ActivityRules
{
    // an activity needs a staff member or a typed name
    public static bool HasResponsible(int? responsibleStaffId, string? responsiblePerson)
    {
        return responsibleStaffId is not null || !string.IsNullOrWhiteSpace(responsiblePerson);
    }

    // one point can have a goal only once, the weight says how much
    public static bool HasUniqueGoals(IEnumerable<int> goalIds)
    {
        var list = goalIds.ToList();
        return list.Count == list.Distinct().Count();
    }
}
