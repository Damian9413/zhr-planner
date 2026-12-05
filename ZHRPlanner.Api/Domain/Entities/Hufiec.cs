namespace ZHRPlanner.Api.Domain.Entities;

public class Hufiec
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;

    public ICollection<Troop> Troops { get; set; } = new List<Troop>();
}
