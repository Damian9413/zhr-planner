using System.Text.Json;
using System.Text.Json.Serialization;

namespace ZHRPlanner.Api.Domain.Snapshots;

// the only place that turns a version into json and back
public static class WorkPlanSnapshotJson
{
    // the same names and enums as the api, empty fields like missing hours are left out
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() },
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    public static string Serialize(WorkPlanSnapshotContent content)
    {
        return JsonSerializer.Serialize(content, Options);
    }

    public static WorkPlanSnapshotContent Deserialize(string json)
    {
        return JsonSerializer.Deserialize<WorkPlanSnapshotContent>(json, Options)
            ?? throw new InvalidOperationException("A plan version has no content.");
    }
}
