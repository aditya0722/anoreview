import { db } from "@/src/db";
import { users } from "@/src/db/schema/user";
import {NextAuthOptions} from "next-auth";
import bcrypt from "bcryptjs";
import CredentialsProvider from "next-auth/providers/credentials";

import { or,eq } from "drizzle-orm";


export const authOptions: NextAuthOptions={
    providers:[
        CredentialsProvider({
            id: "credentials",
            name: "Credentials",

            credentials: {
                identifier: { label: "User Name or Email", type: "text", placeholder: "jsmith" },
                password: { label: "Password", type: "password" }
            },

            async authorize(credentials){
                try{
                    if (!credentials?.identifier || !credentials?.password) {

                        return null;
                    }

                    const identifier = credentials.identifier.trim();

                    if(!identifier){
                         throw new Error ("Enter Email  or Name")
                    }
                    const [user] = await db.select().from(users).where(or(
                        eq(users.email,identifier),
                        eq(users.name,identifier)
                    )).limit(1);

                    if(!user){
                        throw new Error("User not found");
                    }

                    if(!user.isVerified ){
                        throw new Error ("Please verify your Account First")
                    }

                    const isPasswordCorrect = await bcrypt.compare(
                        credentials.password, 
                        user.password
                    );

                    if(!isPasswordCorrect){
                        throw new Error("Incorrect password");
                    }
                     return {
                        id: String(user.id),
                        name: user.name,
                        userName: user.name,
                        email: user.email,
                        isVerified:user.isVerified,
                    
                    };
                }catch(error:any){
                   
                    console.error("Authentication error:", error);
                    throw error;
                    
                }
            }
        }) 
    ],
    callbacks:{
        async session({ session,  token }) {
            if (typeof token._id === "number" && Number.isSafeInteger(token._id)) {
                session.user._id = token._id;
            } else if (token.sub) {
                const userId = Number(token.sub);
                if (Number.isSafeInteger(userId)) {
                    session.user._id = userId;
                }
            }

            session.user.name = token.name ?? token.userName ?? null;
            session.user.userName = token.userName ?? token.name ?? undefined;
            session.user.isVerified = token.isVerified;
            return session;
        },
        async jwt({ token, user }) {

            if(user){
                const userId = Number(user.id);
                if (Number.isSafeInteger(userId)) {
                    token._id = userId;
                }
                token.name = user.name;
                token.userName = user.userName ?? user.name ?? undefined;
                token.isVerified = user.isVerified;
            }
            return token
        }
    },
    pages:{
        signIn:"/sign-in"
    },
    session:{
        strategy:"jwt"

        
    },
    secret:process.env.NEXTAUTH_SECRET
}

