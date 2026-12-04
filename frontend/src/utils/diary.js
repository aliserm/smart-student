const dateFormatter = new Intl.DateTimeFormat("kk-KZ", {
  timeZone: "Asia/Qyzylorda",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDate(value) {
  if (!value) return "Мерзім көрсетілмеген";
  return dateFormatter.format(new Date(value));
}

export function assignmentStatus(assignment) {
  const submission = assignment.my_submission;

  if (submission?.score != null) {
    return {
      label: "Бағаланған",
      type: "graded",
    };
  }

  if (submission) {
    return {
      label: "Тексерілуде",
      type: "submitted",
    };
  }

  if (
    assignment.due_at &&
    new Date(assignment.due_at).getTime() < Date.now()
  ) {
    return {
      label: "Мерзімі өткен",
      type: "overdue",
    };
  }

  return {
    label: "Орындалмаған",
    type: "pending",
  };
}