using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using ZHRPlanner.Api.Data;
using ZHRPlanner.Api.Domain.Enums;
using ZHRPlanner.Api.Domain.Rules;
using ZHRPlanner.Api.Dtos.ReviewNotes;
using ZHRPlanner.Api.Mappings;
using ZHRPlanner.Api.Services;

namespace ZHRPlanner.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/workplans/{workPlanId:int}")]
public class ReviewNotesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PlanAccess _access;
    private readonly ReviewNoteService _notes;

    public ReviewNotesController(AppDbContext context, PlanAccess access, ReviewNoteService notes)
    {
        _context = context;
        _access = access;
        _notes = notes;
    }

    [HttpGet("reviews")]
    public async Task<ActionResult<List<ReviewRoundResponse>>> GetReviews(int workPlanId)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var notes = await _notes.ListAsync(workPlanId);
        var rounds = notes
            .GroupBy(note => note.RoundNumber)
            .Select(group => new ReviewRoundResponse(
                group.Key,
                group.Select(note => note.ToResponse()).ToList()))
            .ToList();

        return Ok(rounds);
    }

    [HttpPost("activities/{activityId:int}/notes")]
    [Authorize(Roles = AppRoles.KomendaHufca)]
    public async Task<ActionResult<ReviewNoteResponse>> Create(
        int workPlanId,
        int activityId,
        CreateReviewNoteRequest request)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var plan = await _context.WorkPlans.FindAsync(workPlanId);
        if (plan is null)
            return NotFound();

        var user = CurrentUser.From(User);
        if (!ReviewNoteRules.CanAdd(user.Role, plan.Status))
            return ApiProblems.Of(StatusCodes.Status409Conflict, "A note can be added only while the plan is submitted or sent back for changes");

        var note = await _notes.AddToActivityAsync(workPlanId, activityId, user.Id, request.Text);
        if (note is null)
            return NotFound();

        return CreatedAtAction(nameof(GetReviews), new { workPlanId }, note.ToResponse());
    }

    [HttpPost("notes")]
    [Authorize(Roles = AppRoles.KomendaHufca)]
    public async Task<ActionResult<ReviewNoteResponse>> CreateForPlan(int workPlanId, CreatePlanNoteRequest request)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var plan = await _context.WorkPlans.FindAsync(workPlanId);
        if (plan is null)
            return NotFound();

        var user = CurrentUser.From(User);
        if (!ReviewNoteRules.CanAdd(user.Role, plan.Status))
            return ApiProblems.Of(StatusCodes.Status409Conflict, "A note can be added only while the plan is submitted or sent back for changes");

        if (request.Date is { } date && !ScheduleRules.InsideTrip(date, plan.StartDate, plan.EndDate))
        {
            ModelState.AddModelError(nameof(request.Date), "Date must be inside the work plan dates.");
            return ValidationProblem();
        }

        var note = await _notes.AddToPlanAsync(workPlanId, user.Id, request.Text, request.Date, request.Block);
        return CreatedAtAction(nameof(GetReviews), new { workPlanId }, note.ToResponse());
    }

    [HttpPatch("notes/{id:int}/addressed")]
    [Authorize(Roles = AppRoles.Druzynowy)]
    public async Task<ActionResult<ReviewNoteResponse>> Address(
        int workPlanId,
        int id,
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] AddressReviewNoteRequest? request)
    {
        var denied = await _access.Reading(User, workPlanId);
        if (denied is not null)
            return denied;

        var plan = await _context.WorkPlans.FindAsync(workPlanId);
        if (plan is null)
            return NotFound();

        var user = CurrentUser.From(User);
        if (!ReviewNoteRules.CanAddress(user.Role, plan.Status))
            return ApiProblems.Of(StatusCodes.Status409Conflict, "A note can be marked done only while changes were requested");

        var result = await _notes.AddressAsync(workPlanId, id, request?.AddressedNote);
        if (result.Status == ReviewNoteAddressStatus.Missing)
            return NotFound();

        if (result.Status == ReviewNoteAddressStatus.AlreadyAddressed)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "This note is already addressed");

        if (result.Status == ReviewNoteAddressStatus.RoundComment)
            return ApiProblems.Of(StatusCodes.Status409Conflict, "A round comment cannot be marked as addressed");

        return Ok(result.Note!.ToResponse());
    }
}
