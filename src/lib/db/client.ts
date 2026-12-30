import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../../generated/prisma/client"
export function connect(){
const connectionString=process.env.DATABASE_URL
if(!connectionString) throw Error("DATABASE_URL required")
return new PrismaClient({adapter:new PrismaPg({connectionString,max:5,connectionTimeoutMillis:4000})})
}
