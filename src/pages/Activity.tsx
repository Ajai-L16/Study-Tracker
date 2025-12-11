import { useActivity } from '@/hooks/useActivity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ListTodo, 
  StickyNote, 
  User, 
  CheckCircle2, 
  Edit2, 
  Trash2, 
  Plus,
  History,
  Trash
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { toast } from '@/hooks/use-toast';

const activityIcons = {
  task_added: { icon: Plus, color: 'text-success bg-success/10' },
  task_edited: { icon: Edit2, color: 'text-warning bg-warning/10' },
  task_deleted: { icon: Trash2, color: 'text-destructive bg-destructive/10' },
  task_completed: { icon: CheckCircle2, color: 'text-success bg-success/10' },
  note_added: { icon: Plus, color: 'text-accent bg-accent/10' },
  note_edited: { icon: Edit2, color: 'text-warning bg-warning/10' },
  note_deleted: { icon: Trash2, color: 'text-destructive bg-destructive/10' },
  profile_updated: { icon: User, color: 'text-primary bg-primary/10' },
};

export default function Activity() {
  const { activities, clearActivities } = useActivity();

  const handleClearAll = () => {
    clearActivities();
    toast({ title: 'Activity cleared', description: 'All activity history has been cleared.' });
  };

  // Group activities by date
  const groupedActivities = activities.reduce((groups, activity) => {
    const date = format(new Date(activity.timestamp), 'yyyy-MM-dd');
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(activity);
    return groups;
  }, {} as Record<string, typeof activities>);

  const sortedDates = Object.keys(groupedActivities).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Activity History</h1>
          <p className="text-muted-foreground">Track all your actions and changes</p>
        </div>
        {activities.length > 0 && (
          <Button variant="outline" onClick={handleClearAll}>
            <Trash className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        )}
      </div>

      {/* Activity Timeline */}
      {activities.length === 0 ? (
        <Card className="shadow-card">
          <CardContent className="py-12 text-center">
            <History className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="text-lg font-medium text-foreground mb-2">No activity yet</h3>
            <p className="text-muted-foreground">
              Your actions will be recorded here as you use the app.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((date) => {
            const dateObj = new Date(date);
            const isToday = format(new Date(), 'yyyy-MM-dd') === date;
            const isYesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd') === date;

            return (
              <div key={date}>
                <h2 className="text-sm font-medium text-muted-foreground mb-3 sticky top-0 bg-background py-2">
                  {isToday ? 'Today' : isYesterday ? 'Yesterday' : format(dateObj, 'EEEE, MMMM d, yyyy')}
                </h2>
                <div className="space-y-3">
                  {groupedActivities[date].map((activity, index) => {
                    const { icon: Icon, color } = activityIcons[activity.type] || { 
                      icon: ListTodo, 
                      color: 'text-muted-foreground bg-muted' 
                    };

                    return (
                      <Card 
                        key={activity.id} 
                        className="shadow-card hover:shadow-card-hover transition-all duration-200"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${color}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground">{activity.description}</p>
                              <p className="text-sm text-muted-foreground mt-1">
                                {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                              </p>
                            </div>
                            <div className="text-xs text-muted-foreground shrink-0">
                              {format(new Date(activity.timestamp), 'h:mm a')}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats */}
      {activities.length > 0 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Activity Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <p className="text-2xl font-bold text-success">
                  {activities.filter(a => a.type === 'task_completed').length}
                </p>
                <p className="text-sm text-muted-foreground">Tasks Completed</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <p className="text-2xl font-bold text-primary">
                  {activities.filter(a => a.type === 'task_added').length}
                </p>
                <p className="text-sm text-muted-foreground">Tasks Added</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <p className="text-2xl font-bold text-accent">
                  {activities.filter(a => a.type.includes('note')).length}
                </p>
                <p className="text-sm text-muted-foreground">Note Actions</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-secondary/50">
                <p className="text-2xl font-bold text-foreground">{activities.length}</p>
                <p className="text-sm text-muted-foreground">Total Actions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
