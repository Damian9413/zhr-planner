using Microsoft.EntityFrameworkCore;
using ZHRPlanner.Api.Domain.Entities;
using ZHRPlanner.Api.Domain.Rules;

namespace ZHRPlanner.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Activity> Activities { get; set; } = null!;
    public DbSet<ActivityGoal> ActivityGoals { get; set; } = null!;
    public DbSet<Goal> Goals { get; set; } = null!;
    public DbSet<WorkPlan> WorkPlans { get; set; } = null!;
    public DbSet<Troop> Troops { get; set; } = null!;
    public DbSet<Patrol> Patrols { get; set; } = null!;
    public DbSet<Hufiec> Hufce { get; set; } = null!;
    public DbSet<User> Users { get; set; } = null!;
    public DbSet<ReviewNote> ReviewNotes { get; set; } = null!;
    public DbSet<StaffMember> StaffMembers { get; set; } = null!;
    public DbSet<ActivityStep> ActivitySteps { get; set; } = null!;
    public DbSet<ActivityAttachment> ActivityAttachments { get; set; } = null!;
    public DbSet<PlanMaterial> PlanMaterials { get; set; } = null!;
    public DbSet<StaffTask> StaffTasks { get; set; } = null!;
    public DbSet<StepGoal> StepGoals { get; set; } = null!;
    public DbSet<WorkPlanSnapshot> WorkPlanSnapshots { get; set; } = null!;
    public DbSet<Notification> Notifications { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // ActivityGoal: the same activity cannot be linked to the same goal twice.
        modelBuilder.Entity<ActivityGoal>()
            .HasKey(e => new { e.ActivityId, e.GoalId });

        // weight stays between 1 and 5
        modelBuilder.Entity<ActivityGoal>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_ActivityGoals_Weight",
                "\"Weight\" >= 1 AND \"Weight\" <= 5"));

        // Troop
        modelBuilder.Entity<Troop>()
            .Property(t => t.ShortName)
            .HasMaxLength(50);

        modelBuilder.Entity<Troop>()
            .Property(t => t.FullName)
            .HasMaxLength(200);

        // a hufiec with troops cannot be deleted
        modelBuilder.Entity<Troop>()
            .HasOne(t => t.Hufiec)
            .WithMany(h => h.Troops)
            .HasForeignKey(t => t.HufiecId)
            .OnDelete(DeleteBehavior.Restrict);

        // a troop with work plans cannot be deleted
        modelBuilder.Entity<WorkPlan>()
            .HasOne(wp => wp.Troop)
            .WithMany(t => t.WorkPlans)
            .HasForeignKey(wp => wp.TroopId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Hufiec>()
            .Property(h => h.Name)
            .HasMaxLength(200);

        modelBuilder.Entity<User>()
            .Property(u => u.Email)
            .HasMaxLength(200);

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<User>()
            .Property(u => u.PasswordHash)
            .HasMaxLength(500);

        modelBuilder.Entity<User>()
            .Property(u => u.Role)
            .HasConversion<string>();

        modelBuilder.Entity<User>()
            .Property(u => u.DisplayName)
            .HasMaxLength(100);

        modelBuilder.Entity<User>()
            .Property(u => u.Nickname)
            .HasMaxLength(50);

        // WorkPlan
        modelBuilder.Entity<WorkPlan>()
            .Property(wp => wp.Name)
            .HasMaxLength(100);

        modelBuilder.Entity<WorkPlan>()
            .Property(wp => wp.Location)
            .HasMaxLength(200);

        modelBuilder.Entity<WorkPlan>()
            .Property(wp => wp.DailySchedule)
            .HasMaxLength(4000);

        modelBuilder.Entity<WorkPlan>()
            .Property(wp => wp.Characteristics)
            .HasMaxLength(2000);

        modelBuilder.Entity<WorkPlan>()
            .Property(wp => wp.TripType)
            .HasConversion<string>();

        modelBuilder.Entity<WorkPlan>()
            .Property(wp => wp.Status)
            .HasConversion<string>();

        // Goal
        modelBuilder.Entity<Goal>()
            .Property(g => g.Category)
            .HasConversion<string>();
        
        modelBuilder.Entity<Goal>()
            .Property(g => g.Name)
            .HasMaxLength(200);

        modelBuilder.Entity<Goal>()
            .Property(g => g.Description)
            .HasMaxLength(1000);

        // Activity
        modelBuilder.Entity<Activity>()
            .Property(a => a.Name)
            .HasMaxLength(200);

        modelBuilder.Entity<Activity>()
            .Property(a => a.Description)
            .HasMaxLength(1000);

        modelBuilder.Entity<Activity>()
            .Property(a => a.Location)
            .HasMaxLength(200);

        modelBuilder.Entity<Activity>()
            .Property(a => a.NeededItems)
            .HasMaxLength(1000);

        modelBuilder.Entity<Activity>()
            .Property(a => a.ResponsiblePerson)
            .HasMaxLength(100);

        modelBuilder.Entity<Activity>()
            .Property(a => a.SafetyNotes)
            .HasMaxLength(1000);

        modelBuilder.Entity<Activity>()
            .Property(a => a.StartBlock)
            .HasConversion<string>()
            .HasMaxLength(20);

        modelBuilder.Entity<Activity>()
            .Property(a => a.EndBlock)
            .HasConversion<string>()
            .HasMaxLength(20);

        // order is a position so it cannot be negative
        modelBuilder.Entity<Activity>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_Activities_Order",
                "\"Order\" >= 0"));

        // a removed staff member leaves the activity without a person
        modelBuilder.Entity<Activity>()
            .HasOne(a => a.ResponsibleStaff)
            .WithMany()
            .HasForeignKey(a => a.ResponsibleStaffId)
            .OnDelete(DeleteBehavior.SetNull);

        // StaffMember
        modelBuilder.Entity<StaffMember>()
            .Property(s => s.Name)
            .HasMaxLength(100);

        modelBuilder.Entity<StaffMember>()
            .Property(s => s.Role)
            .HasConversion<string>()
            .HasMaxLength(20);

        modelBuilder.Entity<StaffMember>()
            .Property(s => s.Color)
            .HasConversion<string>()
            .HasMaxLength(10);

        // the same name cannot repeat in one plan staff
        modelBuilder.Entity<StaffMember>()
            .HasIndex(s => new { s.WorkPlanId, s.Name })
            .IsUnique();

        // ActivityStep
        modelBuilder.Entity<ActivityStep>()
            .Property(s => s.Text)
            .HasMaxLength(500);

        modelBuilder.Entity<ActivityAttachment>()
            .Property(a => a.FileName)
            .HasMaxLength(AttachmentRules.MaxNameLength);

        // files go away together with their activity
        modelBuilder.Entity<ActivityAttachment>()
            .HasOne(a => a.Activity)
            .WithMany()
            .HasForeignKey(a => a.ActivityId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<StepGoal>()
            .HasKey(sg => new { sg.ActivityStepId, sg.GoalId });

        modelBuilder.Entity<StepGoal>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_StepGoals_Weight",
                "\"Weight\" >= 1 AND \"Weight\" <= 5"));

        modelBuilder.Entity<StaffTask>()
            .Property(t => t.Text)
            .HasMaxLength(300);

        // a task goes away with its person and stays when its activity is deleted
        modelBuilder.Entity<StaffTask>()
            .HasOne(t => t.StaffMember)
            .WithMany()
            .HasForeignKey(t => t.StaffMemberId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<StaffTask>()
            .HasOne(t => t.Activity)
            .WithMany()
            .HasForeignKey(t => t.ActivityId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<PlanMaterial>()
            .Property(m => m.Kind)
            .HasConversion<string>()
            .HasMaxLength(10);

        modelBuilder.Entity<PlanMaterial>()
            .Property(m => m.Title)
            .HasMaxLength(200);

        modelBuilder.Entity<PlanMaterial>()
            .Property(m => m.Text)
            .HasMaxLength(4000);

        modelBuilder.Entity<PlanMaterial>()
            .Property(m => m.Url)
            .HasMaxLength(1000);

        modelBuilder.Entity<PlanMaterial>()
            .Property(m => m.FileName)
            .HasMaxLength(AttachmentRules.MaxNameLength);

        modelBuilder.Entity<PlanMaterial>()
            .Property(m => m.ContentType)
            .HasMaxLength(50);

        // each kind must have its own field filled
        modelBuilder.Entity<PlanMaterial>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_PlanMaterials_KindFields",
                "(\"Kind\" = 'Note' AND \"Text\" IS NOT NULL) OR (\"Kind\" = 'Link' AND \"Url\" IS NOT NULL) OR (\"Kind\" = 'File' AND \"Content\" IS NOT NULL)"));

        modelBuilder.Entity<ActivityStep>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_ActivitySteps_Order",
                "\"Order\" >= 0"));

        modelBuilder.Entity<ActivityStep>()
            .HasOne(s => s.ResponsibleStaff)
            .WithMany()
            .HasForeignKey(s => s.ResponsibleStaffId)
            .OnDelete(DeleteBehavior.SetNull);

        // Patrol
        modelBuilder.Entity<Patrol>()
            .Property(p => p.Name)
            .HasMaxLength(100);

        modelBuilder.Entity<Patrol>()
            .Property(p => p.Notes)
            .HasMaxLength(1000);

        modelBuilder.Entity<Patrol>()
            .Property(p => p.LeaderName)
            .HasMaxLength(50);

        // member count stays between 1 and 100
        modelBuilder.Entity<Patrol>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_Patrols_MemberCount",
                "\"MemberCount\" >= 1 AND \"MemberCount\" <= 100"));

        // same patrol name cannot repeat on one plan
        modelBuilder.Entity<Patrol>()
            .HasIndex(p => new { p.WorkPlanId, p.Name })
            .IsUnique();

        modelBuilder.Entity<ReviewNote>()
            .Property(n => n.ActivityName)
            .HasMaxLength(200);

        modelBuilder.Entity<ReviewNote>()
            .Property(n => n.Text)
            .HasMaxLength(1000);

        modelBuilder.Entity<ReviewNote>()
            .Property(n => n.AddressedNote)
            .HasMaxLength(500);

        modelBuilder.Entity<ReviewNote>()
            .Property(n => n.Block)
            .HasConversion<string>()
            .HasMaxLength(20);

        // a cell needs both date and block
        modelBuilder.Entity<ReviewNote>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_ReviewNotes_Anchor",
                "(\"Date\" IS NULL) = (\"Block\" IS NULL)"));

        modelBuilder.Entity<ReviewNote>()
            .HasOne(n => n.WorkPlan)
            .WithMany()
            .HasForeignKey(n => n.WorkPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        // deleting an activity keeps the note and clears the link
        modelBuilder.Entity<ReviewNote>()
            .HasOne(n => n.Activity)
            .WithMany()
            .HasForeignKey(n => n.ActivityId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<ReviewNote>()
            .HasOne(n => n.CreatedByUser)
            .WithMany()
            .HasForeignKey(n => n.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        // a version a note points to cannot go away
        modelBuilder.Entity<ReviewNote>()
            .HasOne(n => n.WorkPlanSnapshot)
            .WithMany()
            .HasForeignKey(n => n.WorkPlanSnapshotId)
            .OnDelete(DeleteBehavior.Restrict);

        // WorkPlanSnapshot: history, so the plan and the author cannot be deleted under it
        modelBuilder.Entity<WorkPlanSnapshot>()
            .Property(s => s.Content)
            .HasColumnType("jsonb");

        modelBuilder.Entity<WorkPlanSnapshot>()
            .HasIndex(s => new { s.WorkPlanId, s.Version })
            .IsUnique();

        modelBuilder.Entity<WorkPlanSnapshot>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_WorkPlanSnapshots_Version",
                "\"Version\" >= 1"));

        modelBuilder.Entity<WorkPlanSnapshot>()
            .HasOne(s => s.WorkPlan)
            .WithMany()
            .HasForeignKey(s => s.WorkPlanId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<WorkPlanSnapshot>()
            .HasOne(s => s.CreatedByUser)
            .WithMany()
            .HasForeignKey(s => s.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Notification
        modelBuilder.Entity<Notification>()
            .Property(n => n.Status)
            .HasConversion<string>()
            .HasMaxLength(20);

        // the bell reads the newest notifications of one person
        modelBuilder.Entity<Notification>()
            .HasIndex(n => new { n.UserId, n.CreatedAt });

        // notifications are the inbox of one person, they go away only with the account
        modelBuilder.Entity<Notification>()
            .HasOne(n => n.User)
            .WithMany()
            .HasForeignKey(n => n.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Notification>()
            .HasOne(n => n.WorkPlan)
            .WithMany()
            .HasForeignKey(n => n.WorkPlanId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}