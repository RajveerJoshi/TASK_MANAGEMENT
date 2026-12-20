export interface CsvTaskRecord {
  id: string;
  title: string;
  description?: string;
  status: string;
  tag?: string;
  progress: number;
  dueDate?: string | null;
  assignees?: string;
  createdAt: string;
}

const escapeCsvValue = (val: unknown): string => {
  if (val == null) return "";
  const str = String(val).replace(/"/g, '""');
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str}"`;
  }
  return str;
};

export const exportTasksToCsv = (tasks: CsvTaskRecord[]): string => {
  const headers = [
    "Task ID",
    "Title",
    "Description",
    "Status",
    "Tag",
    "Progress (%)",
    "Due Date",
    "Assignees",
    "Created At",
  ];

  const rows = tasks.map((task) => [
    escapeCsvValue(task.id),
    escapeCsvValue(task.title),
    escapeCsvValue(task.description || ""),
    escapeCsvValue(task.status),
    escapeCsvValue(task.tag || ""),
    escapeCsvValue(`${task.progress}%`),
    escapeCsvValue(task.dueDate || ""),
    escapeCsvValue(task.assignees || ""),
    escapeCsvValue(task.createdAt),
  ]);

  return [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
};
