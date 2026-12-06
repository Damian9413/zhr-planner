namespace ZHRPlanner.Api.Domain.Rules;

public static class ActivityRules
{
    // an activity needs a staff member or a typed name
    public static bool HasResponsible(int? responsibleStaffId, string? responsiblePerson)
    {
        return responsibleStaffId is not null || !string.IsNullOrWhiteSpace(responsiblePerson);
    }
}
