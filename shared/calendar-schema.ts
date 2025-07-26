import { pgTable, serial, integer, text, timestamp, boolean, date, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Admin availability slots table
export const availabilitySlots = pgTable("availability_slots", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  isBooked: boolean("is_booked").default(false),
  duration: integer("duration").default(20), // 20 minutes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Planning call bookings table
export const planningCallBookings = pgTable("planning_call_bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  slotId: integer("slot_id").notNull(),
  userEmail: text("user_email").notNull(),
  userName: text("user_name").notNull(),
  shootBookingId: text("shoot_booking_id"), // Link to shoot booking
  callPurpose: text("call_purpose").default("Pre-shoot planning discussion"),
  status: text("status").default("confirmed"), // confirmed, completed, cancelled
  meetingLink: text("meeting_link"), // Zoom/Google Meet link
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const insertAvailabilitySlotSchema = createInsertSchema(availabilitySlots).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertPlanningCallBookingSchema = createInsertSchema(planningCallBookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export type AvailabilitySlot = typeof availabilitySlots.$inferSelect;
export type InsertAvailabilitySlot = z.infer<typeof insertAvailabilitySlotSchema>;
export type PlanningCallBooking = typeof planningCallBookings.$inferSelect;
export type InsertPlanningCallBooking = z.infer<typeof insertPlanningCallBookingSchema>;