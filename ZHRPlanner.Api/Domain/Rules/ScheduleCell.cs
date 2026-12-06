using ZHRPlanner.Api.Domain.Enums;

namespace ZHRPlanner.Api.Domain.Rules;

public readonly record struct ScheduleCell(DateOnly Date, ScheduleBlock Block) : IComparable<ScheduleCell>
{
    // date first then block order in the day
    public int CompareTo(ScheduleCell other)
    {
        var byDate = Date.CompareTo(other.Date);
        return byDate != 0 ? byDate : Block.CompareTo(other.Block);
    }
}
