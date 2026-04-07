import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  Activity,
  Bell,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Dumbbell,
  Flame,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  User,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { data: notifications, isLoading } = (trpc as any).notifications.getAll.useQuery();
  const markAllRead = (trpc as any).notifications.markAllRead.useMutation({
    onSuccess: () => (trpc as any).useUtils().notifications.getAll.invalidate(),
  });

  const typeIcons: Record<string, any> = {
    reminder: Bell,
    milestone: CheckCircle2,
    adjustment: RefreshCw,
    tip: Brain,
  };

  return (
    <div className="absolute right-0 top-full mt-2 w-80 card-glow rounded-lg overflow-hidden z-50 shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
        <div className="font-condensed text-xs tracking-[0.2em] uppercase text-foreground font-bold">Notifications</div>
        <button
          onClick={() => markAllRead.mutate(undefined)}
          className="font-condensed text-xs text-primary hover:text-primary/80 tracking-wider"
        >
          Mark all read
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {isLoading && (
          <div className="flex justify-center py-6">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
          </div>
        )}
        {!isLoading && (!notifications || notifications.length === 0) && (
          <div className="text-center py-8 font-condensed text-xs text-muted-foreground tracking-wider">
            No notifications yet
          </div>
        )}
        {notifications?.map((n: any) => {
          const Icon = typeIcons[n.type] || Bell;
          return (
            <div
              key={n.id}
              className={`px-4 py-3 border-b border-border/20 hover:bg-secondary/20 transition-colors ${!n.isRead ? "bg-primary/5" : ""}`}
            >
              <div className="flex gap-3">
                <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${!n.isRead ? "text-primary" : "text-muted-foreground"}`} />
                <div>
                  <div className="font-condensed text-xs font-bold text-foreground tracking-wide">{n.title}</div>
                  <div className="font-condensed text-xs text-muted-foreground/70 tracking-wide mt-0.5">{n.message}</div>
                  <div className="font-condensed text-xs text-muted-foreground/40 tracking-wider mt-1">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, loading, isAuthenticated } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const { data: stats } = (trpc as any).profile.getStats.useQuery(undefined, { enabled: isAuthenticated });
  const { data: plans, isLoading: plansLoading } = (trpc as any).plan.getAll.useQuery(undefined, { enabled: isAuthenticated });
  const { data: notifications } = (trpc as any).notifications.getAll.useQuery(undefined, { enabled: isAuthenticated });
  const sendReminder = (trpc as any).notifications.sendWeeklyReminder.useMutation({
    onSuccess: () => (trpc as any).useUtils().notifications.getAll.invalidate(),
  });

  const unreadCount = notifications?.filter((n: any) => !n.isRead).length || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-6">
          <h2 className="font-display text-4xl text-chiaroscuro">ACCESS REQUIRED</h2>
          <p className="font-condensed text-muted-foreground tracking-wide">Please sign in to access your dashboard.</p>
          <a href={getLoginUrl()}>
            <button className="btn-gold px-8 py-3 rounded-sm text-sm">Sign In</button>
          </a>
        </div>
      </div>
    );
  }

  const activePlan = plans?.find((p: any) => p.status === "active");
  const completedPlans = plans?.filter((p: any) => p.status === "completed") || [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_40%_40%_at_80%_20%,oklch(0.78_0.12_75/0.04)_0%,transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="border-b border-border/40 bg-background/90 backdrop-blur-md sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-7 h-7 rounded-sm bg-primary/10 border border-primary/30 flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-primary" fill="currentColor" />
              </div>
              <span className="font-display text-base tracking-widest text-foreground">VITALFORGE</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/chat">
              <button className="btn-outline-gold px-4 py-2 rounded-sm text-xs flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5" />
                AI Coach
              </button>
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative w-9 h-9 rounded-sm border border-border bg-secondary/30 flex items-center justify-center hover:border-primary/40 transition-colors"
              >
                <Bell className="w-4 h-4 text-muted-foreground" />
                {unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground font-condensed text-xs flex items-center justify-center">
                    {unreadCount}
                  </div>
                )}
              </button>
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <NotificationPanel onClose={() => setShowNotifications(false)} />
                </>
              )}
            </div>

            {/* User avatar */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-sm border border-border bg-secondary/30">
              <div className="w-6 h-6 rounded-sm bg-primary/20 border border-primary/30 flex items-center justify-center">
                <User className="w-3 h-3 text-primary" />
              </div>
              <span className="font-condensed text-xs text-foreground/80 tracking-wide">{user?.name || "User"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8 max-w-5xl relative z-10">
        {/* Welcome */}
        <div className="mb-8">
          <div className="font-condensed text-xs tracking-[0.4em] uppercase text-primary mb-1">Welcome back</div>
          <h1 className="font-display text-4xl text-chiaroscuro">{user?.name?.toUpperCase() || "WARRIOR"}</h1>
          <p className="font-condensed text-muted-foreground tracking-wide mt-1">
            {activePlan ? `Week ${activePlan.weekNumber} of your wellness journey` : "Start your wellness journey today"}
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Active Plan", value: activePlan ? `Week ${activePlan.weekNumber}` : "None", icon: Flame, color: "oklch(0.78 0.12 75)" },
            { label: "Weeks Completed", value: stats?.completedWeeks || 0, icon: CheckCircle2, color: "oklch(0.7 0.14 150)" },
            { label: "Total Plans", value: stats?.totalPlans || 0, icon: Calendar, color: "oklch(0.72 0.13 300)" },
          ].map((stat) => (
            <div key={stat.label} className="card-glow rounded-lg p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0" style={{ background: `${stat.color}15`, border: `1px solid ${stat.color}30` }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <div>
                <div className="font-display text-2xl" style={{ color: stat.color }}>{stat.value}</div>
                <div className="font-condensed text-xs text-muted-foreground tracking-wider uppercase">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Active Plan */}
        {activePlan ? (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-condensed text-xs tracking-[0.3em] uppercase text-muted-foreground">Active Plan</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => sendReminder.mutate(undefined)}
                  className="btn-outline-gold px-3 py-1.5 rounded-sm text-xs flex items-center gap-1.5"
                >
                  <Bell className="w-3 h-3" />
                  Send Reminder
                </button>
              </div>
            </div>
            <div className="card-glow rounded-lg p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="font-condensed text-xs tracking-[0.2em] uppercase text-primary mb-1">Week {activePlan.weekNumber}</div>
                  <h3 className="font-display text-3xl text-foreground">YOUR WELLNESS PLAN</h3>
                  <p className="font-condensed text-xs text-muted-foreground tracking-wider mt-1">
                    Created {new Date(activePlan.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/adjust/${activePlan.id}`}>
                    <button className="btn-outline-gold px-4 py-2 rounded-sm text-xs flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5" />
                      Check-in
                    </button>
                  </Link>
                  <Link href={`/dashboard/plan/${activePlan.id}`}>
                    <button className="btn-gold px-4 py-2 rounded-sm text-xs flex items-center gap-2">
                      View Plan
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </Link>
                </div>
              </div>

              {/* Plan overview cards */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  {
                    icon: Dumbbell,
                    label: "Fitness",
                    overview: activePlan.fitnessPlan?.overview,
                    detail: `${activePlan.fitnessPlan?.weeklySchedule?.filter((d: any) => !d.isRestDay).length || 0} workout days`,
                    color: "oklch(0.78 0.12 75)",
                  },
                  {
                    icon: Activity,
                    label: "Nutrition",
                    overview: activePlan.nutritionPlan?.overview,
                    detail: `${activePlan.nutritionPlan?.dailyCalorieTarget || 0} kcal/day`,
                    color: "oklch(0.7 0.14 150)",
                  },
                  {
                    icon: Brain,
                    label: "Mental Wellness",
                    overview: activePlan.mentalHealthPlan?.overview,
                    detail: `${activePlan.mentalHealthPlan?.weeklyHabits?.length || 0} daily habits`,
                    color: "oklch(0.72 0.13 300)",
                  },
                ].map((item) => (
                  <div key={item.label} className="card-void rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <item.icon className="w-4 h-4" style={{ color: item.color }} />
                      <div className="font-condensed text-xs tracking-[0.2em] uppercase" style={{ color: item.color }}>{item.label}</div>
                    </div>
                    <p className="font-condensed text-xs text-muted-foreground/70 leading-relaxed tracking-wide line-clamp-3">
                      {item.overview || "Plan details available"}
                    </p>
                    <div className="font-condensed text-xs text-foreground/60 mt-2 tracking-wider">{item.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-8">
            <div className="card-glow rounded-lg p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-6">
                <Zap className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-4xl text-chiaroscuro mb-3">START YOUR JOURNEY</h3>
              <p className="font-condensed text-muted-foreground tracking-wide mb-8 max-w-md mx-auto">
                Complete a 5-minute intake assessment and let VitalForge AI create your personalized fitness, nutrition, and mental wellness plan.
              </p>
              <Link href="/intake">
                <button className="btn-gold px-10 py-4 rounded-sm text-base flex items-center gap-3 mx-auto">
                  <Plus className="w-5 h-5" />
                  Create My Plan
                </button>
              </Link>
            </div>
          </div>
        )}

        {/* Past Plans */}
        {completedPlans.length > 0 && (
          <div>
            <h2 className="font-condensed text-xs tracking-[0.3em] uppercase text-muted-foreground mb-4">Past Plans</h2>
            <div className="space-y-3">
              {completedPlans.map((plan: any) => (
                <div key={plan.id} className="card-void rounded-lg p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-sm bg-secondary/50 border border-border flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-condensed text-sm font-bold text-foreground/80 tracking-wide">Week {plan.weekNumber} Plan</div>
                      <div className="font-condensed text-xs text-muted-foreground tracking-wider">
                        Completed · {new Date(plan.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <Link href={`/dashboard/plan/${plan.id}`}>
                    <button className="btn-outline-gold px-4 py-2 rounded-sm text-xs flex items-center gap-1.5">
                      View <ChevronRight className="w-3 h-3" />
                    </button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <Link href="/chat">
            <div className="card-void rounded-lg p-5 hover:border-primary/40 transition-all cursor-pointer group">
              <div className="flex items-center gap-3 mb-2">
                <MessageCircle className="w-5 h-5 text-primary" />
                <div className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">AI Coach Chat</div>
              </div>
              <p className="font-condensed text-xs text-muted-foreground tracking-wide">Ask questions, get advice, and refine your plan with your personal AI wellness coach.</p>
            </div>
          </Link>
          {activePlan && (
            <Link href={`/pdf/${activePlan.id}`}>
              <div className="card-void rounded-lg p-5 hover:border-primary/40 transition-all cursor-pointer group">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="w-5 h-5 text-primary" />
                  <div className="font-condensed text-sm font-bold tracking-wider uppercase text-foreground">Export PDF</div>
                </div>
                <p className="font-condensed text-xs text-muted-foreground tracking-wide">Download your complete wellness plan as a beautifully formatted PDF document.</p>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
