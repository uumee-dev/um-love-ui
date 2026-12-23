import { Empty, PageHeader, Stack, type Task, TaskList } from "@uumee/um-love-ui";
import { ListChecks } from "lucide-react";

interface TasksViewProps {
  tasks: readonly Task[];
  onChange: (tasks: Task[]) => void;
}

export function TasksView({ tasks, onChange }: TasksViewProps) {
  return (
    <Stack width="reading" gap="none">
      <PageHeader
        title="処理"
        icon={<ListChecks />}
        tone="emerald"
        description="書き出しとバックアップの進み具合です。"
      />
      <Stack>
        {tasks.length === 0 ? (
          <Empty
            icon={<ListChecks />}
            title="動いている処理はありません"
            description="写真を書き出すと、ここに出ます。"
          />
        ) : (
          <TaskList
            tasks={tasks}
            onCancel={(id) => onChange(tasks.filter((task) => task.id !== id))}
            onRetry={(id) =>
              onChange(
                tasks.map((task) =>
                  task.id === id ? { ...task, status: "queued", detail: "バックアップの後に始まります" } : task,
                ),
              )
            }
          />
        )}
      </Stack>
    </Stack>
  );
}
