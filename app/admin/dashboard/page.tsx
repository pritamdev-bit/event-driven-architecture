"use client"
import { useClerk, useSession, useUser } from '@clerk/nextjs'
import React from 'react'


const AdminDashboardPage = () => {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
      const data = user?.publicMetadata?.role
      console.log(data);
  
      if (!isLoaded) {
          return null;
      }
  
    return (
      <div>
        <h1>Admin Dashboard</h1>
        <p>This is the admin dashboard page.</p>
        <p>Hi, {user?.emailAddresses[0].emailAddress}</p>
        <p>Role: {JSON.stringify(data)}</p>
        <button className='bg-red-500' onClick={() => signOut()}>Sign out</button>
      </div>
    )
}

export default AdminDashboardPage
