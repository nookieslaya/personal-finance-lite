import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { headers } from "next/headers";
import { redirect } from "next/navigation";



const client = new MongoClient(process.env.MONGODB_URI!);
const db = client.db();

export const auth = betterAuth({
 baseURL: process.env.BETTER_AUTH_URL?.trim(),
 database: mongodbAdapter(db,
    {client,

    }),
    emailAndPassword:{
       enabled:true, 
    },
});


export async function getSession(){
   const result = await auth.api.getSession({
      headers: await headers()
   })
   return result
}


export async function signOut() {
  const result = await auth.api.signOut({
    headers: await headers(),
  });

  if (result.success) {
    redirect("/sign-in");
  }
}
