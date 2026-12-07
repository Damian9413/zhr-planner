using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Snapshots;

namespace ZHRPlanner.Api.Tests;

public class WorkPlanSnapshotTests
{
    private static readonly DateOnly Day1 = new(2027, 7, 5);

    // a plan with parts added out of order, like rows coming from the database
    private static WorkPlan Plan()
    {
        var plan = new WorkPlan
        {
            Id = 3,
            Name = "Summer camp",
            TripType = TripType.ScoutCamp,
            StartDate = Day1,
            EndDate = Day1.AddDays(5),
            Staff = { new StaffMember { Id = 20, Name = "Ola", Role = StaffRole.Obozny } },
            Goals = { new Goal { Id = 2, Name = "Map reading", Category = GoalCategory.Scouting }, new Goal { Id = 1, Name = "Team", Category = GoalCategory.Staff } },
            Patrols = { new Patrol { Name = "Wolves", MemberCount = 7, LeaderName = "Kuba" } },
            Materials =
            {
                new PlanMaterial { Id = 1, Kind = MaterialKind.Note, Title = "Idea", Text = "Bring a guitar" },
                new PlanMaterial { Id = 2, Kind = MaterialKind.Link, Title = "Map", Url = "https://example.com/map" }
            }
        };
        plan.Activities.Add(new Activity { Id = 12, Name = "Campfire", StartDate = Day1, StartBlock = ScheduleBlock.Evening, EndDate = Day1, EndBlock = ScheduleBlock.Evening });
        plan.Activities.Add(new Activity
        {
            Id = 11,
            Name = "Field game",
            StartDate = Day1,
            StartBlock = ScheduleBlock.First,
            EndDate = Day1,
            EndBlock = ScheduleBlock.First,
            StartTime = new TimeOnly(10, 0),
            EndTime = new TimeOnly(12, 0),
            ResponsibleStaffId = 20,
            ActivityGoals = { new ActivityGoal { GoalId = 2, Weight = 3 } },
            Steps =
            {
                new ActivityStep { Id = 2, Order = 1, Text = "Cross the river", Goals = { new StepGoal { GoalId = 1, Weight = 2 } } },
                new ActivityStep { Id = 1, Order = 0, Text = "Find the map", ResponsibleStaffId = 20 }
            }
        });
        plan.Activities.Add(new Activity { Id = 10, Name = "Hike", StartDate = Day1, StartBlock = ScheduleBlock.Second, EndDate = Day1, EndBlock = ScheduleBlock.Second });
        return plan;
    }

    [Fact]
    public void CreateSnapshot_KeepsTheScheduleOrderAndOriginalIds()
    {
        var content = Plan().CreateSnapshot();

        Assert.Equal([11, 10, 12], content.Activities.Select(a => a.Id));
        Assert.Equal([1, 2], content.Goals.Select(g => g.Id));
        Assert.Equal(["Find the map", "Cross the river"], content.Activities[0].Steps.Select(s => s.Text));
        Assert.Equal(WorkPlanSnapshotContent.CurrentSchemaVersion, content.SchemaVersion);
    }

    [Fact]
    public void CreateSnapshot_KeepsGoalsOfActivitiesAndPointsWithStaffNames()
    {
        var game = Plan().CreateSnapshot().Activities[0];

        Assert.Equal(new GoalWeightSnapshot { GoalId = 2, Weight = 3 }, Assert.Single(game.Goals));
        Assert.Equal(new GoalWeightSnapshot { GoalId = 1, Weight = 2 }, Assert.Single(game.Steps[1].Goals));
        Assert.Equal("Ola", game.ResponsibleStaffName);
        Assert.Equal("Ola", game.Steps[0].ResponsibleStaffName);
    }

    [Fact]
    public void CreateSnapshot_KeepsHoursOnlyWhereTheyWereWritten()
    {
        var json = WorkPlanSnapshotJson.Serialize(Plan().CreateSnapshot());
        var content = WorkPlanSnapshotJson.Deserialize(json);

        Assert.Equal(new TimeOnly(10, 0), content.Activities[0].StartTime);
        Assert.Null(content.Activities[1].StartTime);
        Assert.Equal(1, CountOf(json, "\"startTime\""));
    }

    [Fact]
    public void CreateSnapshot_LeavesOutThePatrolLeaderNotesAndFiles()
    {
        var content = Plan().CreateSnapshot();
        var json = WorkPlanSnapshotJson.Serialize(content);

        Assert.Equal("Wolves", Assert.Single(content.Patrols).Name);
        Assert.DoesNotContain("Kuba", json);
        Assert.Equal("https://example.com/map", Assert.Single(content.Links).Url);
        Assert.DoesNotContain("guitar", json);
        Assert.Equal(new StaffSnapshot { Name = "Ola", Role = StaffRole.Obozny }, Assert.Single(content.Staff));
    }

    [Fact]
    public void Snapshot_DoesNotChange_WhenThePlanChangesLater()
    {
        var plan = Plan();
        var content = plan.CreateSnapshot();

        plan.Name = "Renamed";
        plan.Activities.First(a => a.Id == 11).Name = "Other game";
        plan.Goals.Clear();

        Assert.Equal("Summer camp", content.Name);
        Assert.Equal("Field game", content.Activities[0].Name);
        Assert.Equal(2, content.Goals.Count);
    }

    [Fact]
    public void Json_RoundTrip_GivesTheSameJsonWithEnumsAsText()
    {
        var json = WorkPlanSnapshotJson.Serialize(Plan().CreateSnapshot());

        Assert.Equal(json, WorkPlanSnapshotJson.Serialize(WorkPlanSnapshotJson.Deserialize(json)));
        Assert.Contains("\"tripType\":\"ScoutCamp\"", json);
        Assert.Contains("\"startBlock\":\"Evening\"", json);
    }

    [Fact]
    public void Json_OldVersionWithoutAField_ReadsItAsEmpty()
    {
        var content = WorkPlanSnapshotJson.Deserialize("""{"schemaVersion":1,"name":"Old","tripType":"Expedition","startDate":"2026-01-02","endDate":"2026-01-03"}""");

        Assert.Equal("Old", content.Name);
        Assert.Null(content.Location);
        Assert.Empty(content.Activities);
        Assert.Empty(content.Links);
    }

    private static int CountOf(string text, string part) => text.Split(part).Length - 1;
}
