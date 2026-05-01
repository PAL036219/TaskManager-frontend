export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface ProjectMember {
  userId: string;
  name: string;
  email: string;
  role: 'Admin' | 'Member';
}

export interface ProjectResponse {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  members: ProjectMember[];
  createdAt: string;
  updatedAt: string;
  currentUserRole: string;
}

export interface TaskResponse {
  id: string;
  projectId: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  assigneeId: string;
  assigneeName: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  overdue: boolean;
  projectName?: string;
}

export interface DashboardStats {
  total: number;
  todo: number;
  inProgress: number;
  review: number;
  done: number;
  overdue: number;
  projectCount: number;
  tasksByStatus: Record<string, number>;
}
