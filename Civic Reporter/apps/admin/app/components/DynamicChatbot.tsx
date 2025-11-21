"use client";
import { useState, useEffect } from 'react';
import CitizenChatbot from './CitizenChatbot';
import AdminChatbot from './AdminChatbot';

export default function DynamicChatbot() {
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check user role from localStorage or token
    const checkUserRole = () => {
      try {
        // Check if user is logged in
        const authToken = localStorage.getItem('auth_token');
        const adminToken = localStorage.getItem('admin_token');
        
        if (adminToken) {
          setUserRole('admin');
        } else if (authToken) {
          // Check if it's a citizen or department staff
          // For now, assume it's a citizen if they have auth_token but not admin_token
          setUserRole('citizen');
        } else {
          setUserRole('citizen'); // Default to citizen for non-logged in users
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        setUserRole('citizen'); // Default to citizen on error
      } finally {
        setIsLoading(false);
      }
    };

    checkUserRole();

    // Listen for storage changes (login/logout)
    const handleStorageChange = () => {
      checkUserRole();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also check periodically in case of same-tab changes
    const interval = setInterval(checkUserRole, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Don't render anything while loading
  if (isLoading) {
    return null;
  }

  // Render appropriate chatbot based on user role
  if (userRole === 'admin') {
    return <AdminChatbot />;
  } else {
    return <CitizenChatbot />;
  }
}

