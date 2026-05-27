import { z } from "zod";

export const createSessionSchema = z.object({
  sourceMode: z.enum(["demo", "manual", "import", "tiktok_experimental"]),
  title: z.string().optional(),
});

export const sessionIdSchema = z.object({
  sessionId: z.string().uuid(),
});

export const ingestManualSchema = z.object({
  sessionId: z.string().uuid(),
  text: z.string(),
});

export const commentActionSchema = z.object({
  sessionId: z.string().uuid(),
  commentId: z.string().uuid(),
  starred: z.boolean().optional(),
});

export const viewerStarSchema = z.object({
  sessionId: z.string().uuid(),
  viewerId: z.string().uuid(),
  starred: z.boolean(),
});

export const batchIdSchema = z.object({
  sessionId: z.string().uuid(),
  batchId: z.string().uuid(),
});

export const exportFormatSchema = z.object({
  sessionId: z.string().uuid(),
  format: z.enum(["json", "csv", "markdown"]),
});

export const tiktokStartSchema = z.object({
  sessionId: z.string().uuid(),
  input: z.string(),
});

export const settingsUpdateSchema = z.object({
  displayDensity: z.enum(["comfortable", "compact"]).optional(),
  highContrast: z.boolean().optional(),
  reducedMotion: z.boolean().optional(),
  scriptMode: z.enum(["exact", "condensed", "host_rewrite"]).optional(),
  tiktokCaptureEnabled: z.boolean().optional(),
});

export const diagnosticsSchema = z.object({
  includeSessionData: z.boolean().optional(),
  sessionId: z.string().uuid().optional(),
});

export const resolveImportSchema = z.object({
  sessionId: z.string().uuid(),
  errorId: z.string().uuid(),
  text: z.string(),
});
