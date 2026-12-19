import { z } from "zod";
export const id = z.number().int().positive().safe();
export const date = z.iso.date();
const minutes = z.number().int().min(0).max(1440).multipleOf(15);
const name = z.string().trim().min(1).max(80);
export const command = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("cancel"), id, version: id }),
  z.object({
    kind: z.literal("room"),
    id: id.optional(),
    branch_id: id,
    name,
    capacity: id.max(1000),
    equipment: z.string().trim().max(150),
  }),
  z.object({ kind: z.literal("group"), id: id.optional(), branch_id: id, name }),
  z.object({
    kind: z.literal("lesson"),
    id: id.optional(),
    version: id.optional(),
    branch_id: id,
    subject: name,
    day: date,
    start: minutes,
    end: minutes,
    teacher_id: id,
    group_id: id,
    room_id: id,
    weeks: id.max(16).optional(),
    weekdays: z.array(id.max(7)).min(1).max(7).optional(),
  }),
]);
export type Command = z.infer<typeof command>;
