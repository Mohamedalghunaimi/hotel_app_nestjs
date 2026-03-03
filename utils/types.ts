/* eslint-disable prettier/prettier */
import { UserRole } from "@prisma/client"


export type UserPayLoad = {
    id:string,
    name:string,
    role:UserRole
}