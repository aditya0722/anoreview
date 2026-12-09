import {SelectMessage} from "../../lib/validations/message"

export interface apiResponse{
    success: boolean;
    status: number;
    message?: Array<SelectMessage>;
}