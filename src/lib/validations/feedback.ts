import {createInsertSchema,createUpdateSchema,createSelectSchema} from "drizzle-orm/zod";
import {z} from "zod";
import {feedback} from "../../db/schema/feedback";
import { title } from "process";


//insert feedback
export const insertFeedbackSchema = createInsertSchema(feedback,{
    title: (schema)=>schema.min(1).max(255),
    
}).pick({
    title:true,
   
});

//update feedback
export const updateFeedbackSchema = createUpdateSchema(feedback,{
    title: (schema)=>schema.min(1).max(255),
    
}).pick({
    title:true,
    
});



//select feedback
export const selectFeedbackSchema = createSelectSchema(feedback);
