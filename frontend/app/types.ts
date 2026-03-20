export type TimelineItem = {
  id: string;
  type: "task" | "fixed";
  title: string;
  start_time: string;
  end_time: string;
  location?: string;
  energy_cost?: number;
  score?: number;
  score_breakdown?: ScoreBreakdown;
  target_zone?: string | null;
  slot_context?: SlotContext;
  date_status?: "overdue" | "due_today" | "upcoming";
  is_overdue?: boolean;
  assigned_location?: string | null;
  assigned_zone?: string | null;
  location_source?: string;
  task_id?: string;
};

export type ScoreBreakdown = {
  importance: number;
  urgency: number;
  difficulty: number;
  priority: number;
  due_soon: number;
  overdue_bonus: number;
  fits_slot: number;
  size_penalty: number;
  split_bonus: number;
  location_match: number;
  date_status?: "overdue" | "due_today" | "upcoming";
  total: number;
};

export type SlotContext = {
  prev_zone?: string | null;
  next_zone?: string | null;
  prev_location?: string | null;
  next_location?: string | null;
  target_zone?: string | null;
};

export type TaskItem = {
  id: string;
  title: string;
  estimated_duration_min: number;
  remaining_duration_min?: number;
  completed_duration_min?: number;
  last_progress_date?: string | null;
  energy_cost: number;
  deadline: string;
  priority: number;
  status: string;
  splittable?: boolean;
  min_block_min?: number;
  importance?: number;
  urgency?: number;
  difficulty?: number;
  location?: string | null;
};

export type FixedEventItem = {
  id: string;
  title: string;
  type: string;
  start_time: string;
  end_time: string;
  location: string;
};

export type UnscheduledTask = {
  id: string;
  title: string;
  estimated_duration_min: number;
  remaining_duration_min?: number;
  priority: number;
  deadline: string;
  date_status?: "overdue" | "due_today" | "upcoming";
};

export type ScheduleResponse = {
  timeline: TimelineItem[];
  unscheduled_tasks: UnscheduledTask[];
};

export type RoutineTaskItem = {
  id: string;
  title: string;
  estimated_duration_min: number;
  energy_cost: number;
  priority: number;
  splittable?: boolean;
  min_block_min?: number;
  importance?: number;
  urgency?: number;
  difficulty?: number;
  location?: string | null;
  frequency: string;
  weekday?: number | null;
  is_active: boolean;
};

export type LocationItem = {
  id: string;
  name: string;
  zone: string;
  type: "dorm" | "library" | "classroom" | "canteen" | "other";
  preference_score: number;
  is_active: boolean;
};