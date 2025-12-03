import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST() {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "User Id not found!" }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({ where: { id: userId } })
        if (!user) {
            return NextResponse.json({ error: "Database Error: user credentials didn't match!" }, { status: 401 });
        }

        const subscriptionEnds = new Date();
        subscriptionEnds.setMonth(subscriptionEnds.getMonth() + 1);

        const updatedUser = await prisma.user.update(
            {
                where: { id: userId },
                data: {
                    isSubscribed: true,
                    subscriptionEnds: subscriptionEnds,
                },
            });

        return NextResponse.json({ message: "User subscription updated successfully", subscriptionEnds: updatedUser.subscriptionEnds }, { status: 200 })
    } catch (error) {
        console.error("Error updating subscription", error)
        return NextResponse.json({ error: "internal server error" }, { status: 500 })
    }
}

export async function GET() {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "User Id not found!" }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique(
            {
                where: {
                    id: userId
                },
                select: {
                    isSubscribed: true,
                    subscriptionEnds: true
                }
            })
        if (!user) {
            return NextResponse.json({ error: "Database Error: user credentials didn't match!" }, { status: 401 });
        }
        const now = new Date();
        if (user.subscriptionEnds && user.subscriptionEnds < now) {
            await prisma.user.update({
                where: {
                    id: userId
                },
                data: {
                    isSubscribed: false,
                    subscriptionEnds: null,
                }
            })

            return NextResponse.json({
                isSubscribed: false,
                subscriptionEnds: null,
            })
        }

        return NextResponse.json({
            isSubscribed: user.isSubscribed,
            subscriptionEnds: user.subscriptionEnds
        })
    } catch (error) {
        console.error("Error getting subscription", error)
        return NextResponse.json({ error: "internal server error" }, { status: 500 })
    }
}