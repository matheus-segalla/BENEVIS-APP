
import { toast } from "sonner";

// Authorized email - only this email can access the system
export const AUTHORIZED_EMAIL = "benevisloja@gmail.com";

/**
 * Clean up all authentication data stored in the browser
 * This ensures there are no residues from old sessions causing problems
 */
export const cleanupAuthState = () => {
  console.log("Cleaning authentication state...");
  
  try {
    // Remove standard Supabase tokens
    localStorage.removeItem('supabase.auth.token');
    localStorage.removeItem('benevis-auth-storage-key');
    
    // Remove all Supabase-related keys from localStorage
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-') || key.includes('auth-storage')) {
        console.log(`Removing key: ${key}`);
        localStorage.removeItem(key);
      }
    });
    
    // Remove from sessionStorage if it's in use
    if (typeof sessionStorage !== 'undefined') {
      Object.keys(sessionStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-') || key.includes('auth-storage')) {
          console.log(`Removing session key: ${key}`);
          sessionStorage.removeItem(key);
        }
      });
    }
    
    // Remove authentication-related cookies
    document.cookie.split(';').forEach(function(c) {
      if (c.trim().startsWith('sb-')) {
        document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/');
      }
    });
    
    console.log("Authentication state cleaned successfully");
  } catch (error) {
    console.error("Error cleaning authentication state:", error);
  }
};

// Log security events to the console and potentially to a server endpoint
export const logSecurityEvent = (event: string, details: any) => {
  console.log(`SECURITY EVENT: ${event}`, details);
  // In the future, this could send logs to a server endpoint
};

// Check if we're in a Router context
export const isInRouterContext = () => {
  try {
    // This will throw an error if we're not in a Router context
    require('react-router-dom').useLocation();
    return true;
  } catch (e) {
    return false;
  }
};
