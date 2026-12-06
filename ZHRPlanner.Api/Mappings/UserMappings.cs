using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Dtos.Users;

namespace ZHRPlanner.Api.Mappings;

public static class UserMappings
{
    // never send the password hash
    public static UserResponse ToResponse(this User user)
    {
        return new UserResponse(
            user.Id,
            user.Email,
            user.DisplayName,
            user.Nickname,
            user.Role,
            user.TroopId,
            user.HufiecId,
            user.IsActive,
            user.CreatedAt);
    }
}
