"use client"

import { Todo } from '@/app/generated/prisma/client';
import { useUser } from '@clerk/nextjs';
import React, { useCallback, useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import {useDebounceValue} from 'usehooks-ts';

function DashboardPage() {
    const {user} = useUser();
    const [todos, setTodos] = useState<Todo[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [debounceSearchTerm] = useDebounceValue(searchTerm, 300);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [subscriptionEnds, setSubscriptionEnds] = useState<Date | null>(null);

    const fetchTodos = useCallback( async (page: number) => {
        try {
            setLoading(true)
            const response = await fetch(`/api/todos?page=${page}&search=${debounceSearchTerm}`);
            if (!response.ok) {
                toast.error("Failed to fetch todos!");
                throw new Error("Failed to fetch todos!");
            }

            const data = await response.json();
            setTodos(data.todos);
            setTotalPages(data.totalPages);
            setCurrentPage(data.currentPage);

        } catch (error) {
            
        } finally {
            setLoading(false);
        }
    }, [debounceSearchTerm])

    useEffect(()=> {
        fetchTodos(1)
        fetchSubsciptionStatus();
    }, [])

    const fetchSubsciptionStatus = async () => {
        const response = await fetch("/api/subscription");
        if (response.ok) {
           const data = await response.json();
           setIsSubscribed(data.isSubscribed);
           setSubscriptionEnds(data.subscriptionEnds);
        }
    }

    const handleAddTodo = async (title: string) => {
        try {
            const response = await fetch("/api/todos", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({title})
            })
            if (!response.ok) {
                throw new Error("Failed to add todo!");
            }
            toast.success("Todo added successfully!");
            await fetchTodos(currentPage);
        } catch (error) {
            console.log(error);
            toast.error("Failed to add todo!");
        }
    }

    const handleUpdateTodo = async (id: string, completed: boolean) => {
        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({completed})
            })
            if (!response.ok) {
                throw new Error("Failed to update todo!");
            }
            toast.success("Todo updated successfully!");
            await fetchTodos(currentPage);
        } catch (error) {
            console.log(error);
            toast.error("Failed to update todo!");
        }
    }

    const handleDeleteTodo = async (id: string) => {
        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: "DELETE",
            })
            if (!response.ok) {
                throw new Error("Failed to delete todo!");
            }
            toast.success("Todo deleted successfully!");
            await fetchTodos(currentPage);
        } catch (error) {
            console.log(error);
            toast.error("Failed to delete todo!");
        }
    }
  return (
    <div>
    <Toaster/>
      
    </div>
  )
}

export default DashboardPage
