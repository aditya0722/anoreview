import { EmailTemplate } from '../src//app/components/email-template';
import { Resend } from 'resend';
import { emailSchema } from '@/src/lib/validations/email';
import {apiResponse} from "@/src/lib/types/apiResponse"
import { request } from 'https';



const resend = new Resend(process.env.RESEND_API_KEY);

export async function VerificationEmail({email, userName, verificationCode}: {email: string, userName: string, verificationCode: string  }) {
  try {
    
    const validatedBody = emailSchema.safeParse({ email, userName, verificationCode });

    if(!validatedBody.success){
        return Response.json({ success: false,errors: validatedBody.error.issues,},{ status: 400 });
    }

   
    const {data, error} = await resend.emails.send({

      from: 'AnnoReview <no-reply@thepeacefulpeaks.com>',
     // from:'Acme <onboarding@resend.dev>',
      to: email,
      subject: 'Your Verification Code',
      react: EmailTemplate({ userName, verificationCode }),

    });
     

    if(error) {
        console.error("Resend error details:", {
            name: error.name,
            message: error.message,
            statusCode: error.statusCode,
        });

        return Response.json({
            success: false,
            message: error.message,
            errorName: error.name,
            statusCode: error.statusCode,
        },{ status: 500 });
    }
        
    return Response.json({ success: true, status: 200, message: "Verification email sent successfully" }, { status: 200 });
  } catch (error) {
   
    return Response.json({ error }, { status: 500 });
  }
}
