import prisma from "@/lib/prisma";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

async function isAdmin(userId: string) {
    const {users} = await clerkClient();
    const user = await users.getUser(userId);
    return user.publicMetadata.role === "admin";
}