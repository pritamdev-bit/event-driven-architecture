import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

const items_per_page = 10;
export async function GET(req: NextRequest) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const search = searchParams.get("search") || "";

    try {
        const todos = await prisma.todo.findMany({
            where: {
                userId: userId,
                title: {
                    contains: search,
                    mode: "insensitive"
                }
            },
            orderBy: {
                createdAt: "desc",
            },
            take: items_per_page,
            skip: (page - 1) * items_per_page,
        })

        const totalItems = await prisma.todo.count({
            where: {
                userId: userId,
                title: {
                    contains: search,
                    mode: "insensitive"
                }
            }
        })

        const totalPages = Math.ceil(totalItems / items_per_page)
        return NextResponse.json({
            todos,
            currentPage: page,
            totalPages
        })
    } catch (error) {
        console.error("Error getting todos", error)
        return NextResponse.json({ error: "internal server error" }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            include: {
                todos: true
            }
        })
        console.log(user);
        if (!user) {
            return NextResponse.json({ message: "User not found!" }, { status: 404 })
        }

        if (!user.isSubscribed && user.todos.length >= 3) {
            return NextResponse.json({
                error: "Free limit exceeded! Please upgrade to premium plan to avail more todos!"
            }, { status: 403 }
            )
        }

        const { title } = await req.json();
        const newTodo = await prisma.todo.create({
            data: {
                title,
                userId
            }
        })
        return NextResponse.json({message: "Todo added successfully!", newTodo}, {status: 201})

    } catch (error) {
        console.error("Error updating todos", error)
        return NextResponse.json({ error: "internal server error" }, { status: 500 })
    }


}