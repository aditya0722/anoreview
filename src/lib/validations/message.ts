import {createInsertSchema,createUpdateSchema,createSelectSchema} from "drizzle-orm/zod";

import {z} from "zod";

import {messages} from "../../db/schema/message";


//insert message
export const insertMessageSchema = createInsertSchema(messages,{
    message: (schema)=>schema.min(1).max(1000),
    feedbackId: (schema)=>schema.int().positive(),

}).pick({
    message:true,
    feedbackId:true,
});


//update message
export const updateMessageSchema = createUpdateSchema(messages,{
    message: (schema)=>schema.min(1).max(1000),
    feedbackId: (schema)=>schema.int().positive(),
}).pick({
    message:true,
    feedbackId:true,
});

//select message
export const selectMessageSchema = createSelectSchema(messages);

//exporting types
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type UpdateMessage = z.infer<typeof updateMessageSchema>;
export type SelectMessage = z.infer<typeof selectMessageSchema>;


