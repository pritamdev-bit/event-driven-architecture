import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }

    try {
        const todoId = params.id;
        const todo = await prisma.todo.findUnique({
            where: {
                id: todoId
            }
        })
        if (!todo) {
            return NextResponse.json({ message: "todo not found!" }, { status: 401 });
        }

        if (todo.userId !== userId) {
            return NextResponse.json({ error: "You are not authorised for this action!" }, { status: 403 });
        }

        // Delete the todo from the database
        await prisma.todo.delete({
            where: {
                id: todoId
            }
        })

        return NextResponse.json({ message: "Todo deleted successfully!" }, { status: 201 })
    } catch (error) {
        console.error("Error updating todos", error)
        return NextResponse.json({ error: "internal server error" }, { status: 500 })
    }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ message: "unauthorized" }, { status: 401 });
    }

    try {
        const { completed } = await req.json();
        const todoId = params.id;
        const todo = await prisma.todo.findUnique({
            where: {
                id: todoId
            }
        })
        if (!todo) {
            return NextResponse.json({ message: "todo not found!" }, { status: 401 });
        }

        if (todo.userId !== userId) {
            return NextResponse.json({ error: "You are not authorised for this action!" }, { status: 403 });
        }

        const updatedTodo = await prisma.todo.update({
            where: {
                id: todoId
            },
            data: {
                completed
            }
        })

        return NextResponse.json({ message: "Todo updated successfully!", updatedTodo }, { status: 201 })
    } catch (error) {
        console.error("Error updating todo info", error)
        return NextResponse.json({ error: "internal server error" }, { status: 500 })
    }
}