import { z } from "zod";

export const categorySchema = z.object({
	id: z.string(),
	title: z.string(),
	status: z.enum(["published", "draft", "trash"]),
	created: z.string(),
	updated: z.string(),
});

export type Category = z.infer<typeof categorySchema>;

