import { z } from "zod";

export const brandSchema = z.object({
	id: z.string(),
	title: z.string(),
	status: z.enum(["published", "draft", "trash"]),
	created: z.string(),
	updated: z.string(),
});

export type Brand = z.infer<typeof brandSchema>;


