const KEY = "pulsework.tasks.v1";
export function getTasks() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}
export function saveTasks(tasks) {
  localStorage.setItem(KEY, JSON.stringify(tasks));
  return tasks;
}
export const statuses = ["To Do", "In Progress", "Review", "Completed"];
export const projects = [
  "Website Redesign",
  "AI Integration",
  "Database Setup",
  "Security Testing",
];
