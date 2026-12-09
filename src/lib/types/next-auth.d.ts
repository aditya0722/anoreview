import 'next-auth'
import { DefaultSession } from 'next-auth'

declare module 'next-auth'{
    interface User{
        userName?:string,
        isVerified?:boolean
    }
    interface Session {
        user: {
            _id?: number;
            userName?: string;
            isVerified?: boolean;
        } & DefaultSession["user"];
    }
}
declare module 'next-auth/jwt'{
    interface JWT{
         _id?: number,
        userName?:string,
        isVerified?:boolean
    }
}

