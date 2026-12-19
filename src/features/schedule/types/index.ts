export type Item = { id: number; name: string };
export type Room = Item & { capacity: number; equipment: string | null };
export type Group = Item & { size: number };
export type Teacher = Item & { position: string };
export type Lesson = {
  id: number;
  version: number;
  day: string;
  start: number;
  end: number;
  room_id: number;
  teacher_id: number | null;
  group_id: number;
  subject: string;
};
export type Week = {
  branches: Item[];
  branch_id: number | null;
  day: string;
  monday: string;
  rooms: Room[];
  groups: Group[];
  teachers: Teacher[];
  lessons: Lesson[];
};
export type Catalog = "room" | "group" | "teacher";
export type Draft = Partial<Lesson> & Pick<Lesson, "day" | "start" | "end" | "room_id">;
