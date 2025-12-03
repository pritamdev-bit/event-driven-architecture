"use client"
import {  useSession, useUser, useClerk } from '@clerk/nextjs'
import React from 'react'

const DashboardPage = () => {
    const { user, isLoaded } = useUser();
    const { signOut } = useClerk();
    const data = user?.publicMetadata?.role
    console.log(data);

    if (!isLoaded) {
        return null;
    }

  return (
    <div>
      <h1>Dashboard</h1>
      <p>This is the dashboard page.</p>
      <p>Hi, {user?.emailAddresses[0].emailAddress}</p>
      <button className='bg-red-500' onClick={() => signOut()}>Sign out</button>
    </div>
  )
}

export default DashboardPage
