import { Role } from "@/generated/prisma/enums";
import z from "zod";
import { JwtPayload } from "jsonwebtoken";
import { GlobalFields } from "./global";

export const registerUserValidationSchema = z.object({
    firstName: z.string({ error: "First name is required" }).min(3, { message: "First name must be at least 3 charters long" })
                        .max(15, { message: "First name must be at most 15 charters long"}),
    lastName: z.string({ error: "Last name is required" }).min(3, { message: "Last name must be at least 3 charters long" }).max(15, { message: "Last name must be at most 15 charters long" }),
    email: z.email({ error: (issue) => issue.input === undefined ? "Email is required" : "Please enter a valid email address" }),
    password: z.string({ error: "Password is required" }).min(8, "Password must be at least 8 charcters long")
                .max(30, { message: "Password must be at most 30 charcters long"})
                .regex(/[0-9]/, { message: "Password must contain at least one number"})
                .regex(/[^a-zA-Z0-9]/, { message: "Password must contain at least one special character" }),
    // role: z.enum(["USER", "ADMIN"]),


});
export const loginUserValidationSchema = z.object({
    email: z.email(),
    password: z.string(),
});

export interface UserPayload extends JwtPayload{
    userId: string,
    email: string,
    role: Role,
}



export type User = z.infer<typeof registerUserValidationSchema>;
export type LoginUserSchema = z.infer<typeof loginUserValidationSchema>;

export type SafeUser = Omit<User, "password"> & GlobalFields & { role: Role };

export type UserByEmail  = GlobalFields & User
// export type ReturnedLoginUser = { accessToken: string } & UserByEmail;
//export type UserByEmail  = { id: string, isVerified: boolean } & User
// export type ReturnedLoginUser = { accessToken: string } & UserByEmail;

export type UserProfileSchema = {
    id: string,
    userId: string,
    email: string,
    title: string,
    position: string,
    bio: string,
    yearsExp: string,
    githubUrl: string,
    linkedinUrl: string,
    createdAt: Date,
    updatedAt: string
}
