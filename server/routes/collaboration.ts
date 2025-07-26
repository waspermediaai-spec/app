import type { Express } from "express";
import { 
  collaborationTasks, 
  departmentStats, 
  collaborationProgress,
  type CollaborationTask,
  type DepartmentStats,
  type InsertCollaborationTask,
  type InsertDepartmentStats
} from "@shared/schema";
import { db } from "../db";
import { eq, desc, and } from "drizzle-orm";

export function registerCollaborationRoutes(app: Express) {
  
  // Get all collaboration tasks
  app.get("/api/collaboration/tasks", async (req, res) => {
    try {
      const tasks = await db.select().from(collaborationTasks).orderBy(desc(collaborationTasks.createdAt));
      res.json(tasks);
    } catch (error) {
      console.error("Failed to fetch collaboration tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  // Create new collaboration task
  app.post("/api/collaboration/tasks", async (req, res) => {
    try {
      const taskData: InsertCollaborationTask = req.body;
      const [newTask] = await db.insert(collaborationTasks).values(taskData).returning();
      
      // Update department stats for involved departments
      for (const dept of taskData.departments as string[]) {
        await db.insert(departmentStats)
          .values({ 
            departmentName: dept, 
            pendingTasks: 1 
          })
          .onConflictDoUpdate({
            target: departmentStats.departmentName,
            set: {
              pendingTasks: departmentStats.pendingTasks + 1,
              updatedAt: new Date()
            }
          });
      }
      
      res.json(newTask);
    } catch (error) {
      console.error("Failed to create collaboration task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  // Update task progress
  app.patch("/api/collaboration/tasks/:id/progress", async (req, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const { progress, userId, departmentName } = req.body;
      
      // Update task progress
      const [updatedTask] = await db
        .update(collaborationTasks)
        .set({ 
          progress,
          status: progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending',
          completedAt: progress === 100 ? new Date() : null,
          updatedAt: new Date()
        })
        .where(eq(collaborationTasks.id, taskId))
        .returning();

      // Log progress update
      await db.insert(collaborationProgress).values({
        taskId,
        userId,
        departmentName,
        progressUpdate: progress
      });

      // Update department stats if task completed
      if (progress === 100 && updatedTask) {
        const departments = updatedTask.departments as string[];
        for (const dept of departments) {
          await db.insert(departmentStats)
            .values({ 
              departmentName: dept, 
              completedTasks: 1,
              totalPoints: updatedTask.points 
            })
            .onConflictDoUpdate({
              target: departmentStats.departmentName,
              set: {
                completedTasks: departmentStats.completedTasks + 1,
                pendingTasks: Math.max(0, departmentStats.pendingTasks - 1),
                totalPoints: departmentStats.totalPoints + updatedTask.points,
                collaborationRating: Math.min(100, departmentStats.collaborationRating + 5),
                updatedAt: new Date()
              }
            });
        }
      }

      res.json(updatedTask);
    } catch (error) {
      console.error("Failed to update task progress:", error);
      res.status(500).json({ error: "Failed to update progress" });
    }
  });

  // Get department statistics
  app.get("/api/collaboration/departments", async (req, res) => {
    try {
      const stats = await db.select().from(departmentStats);
      res.json(stats);
    } catch (error) {
      console.error("Failed to fetch department stats:", error);
      res.status(500).json({ error: "Failed to fetch department stats" });
    }
  });

  // Get task progress history
  app.get("/api/collaboration/tasks/:id/progress", async (req, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const progressHistory = await db
        .select()
        .from(collaborationProgress)
        .where(eq(collaborationProgress.taskId, taskId))
        .orderBy(desc(collaborationProgress.createdAt));
      
      res.json(progressHistory);
    } catch (error) {
      console.error("Failed to fetch progress history:", error);
      res.status(500).json({ error: "Failed to fetch progress history" });
    }
  });
}