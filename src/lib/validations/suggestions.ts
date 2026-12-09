
import { string, z } from "zod";


export const suggestionSchema = z.object({
    message:string().min(1).max(2000)
})