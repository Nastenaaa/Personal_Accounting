export const hasEditableRights = (role?: string | null) =>
  role === "OWNER" || role === "MEMBER";