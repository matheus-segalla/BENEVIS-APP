
import { useEffect, useState, useCallback } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { useNavigate } from "react-router-dom";

// Lista de emails autorizados que podem acessar o sistema
const AUTHORIZED_EMAILS = [
  "benevisloja@gmail.com",
  // Adicione aqui os emails dos funcionários autorizados
  // "funcionario1@sualoja.com",
  // "funcionario2@sualoja.com",
];

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Use try/catch to safely use useNavigate only if we're in a Router context
  let navigate;
  try {
    navigate = useNavigate();
  } catch (error) {
    // If we're outside Router context, navigate will be undefined
    // We handle this case in the navigation functions
  }

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    // Verifica se o email está na lista de autorizados
    if (!AUTHORIZED_EMAILS.includes(email.toLowerCase())) {
      throw new Error("Este email não está autorizado a acessar o sistema");
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Login error:", error);
      if (error.message.includes("Invalid login credentials")) {
        throw new Error("Email ou senha inválidos");
      } else if (error.message.includes("Email not confirmed")) {
        throw new Error("Email não confirmado. Por favor, verifique sua caixa de entrada.");
      } else {
        throw error;
      }
    }
    
    // Verificar se o email foi confirmado
    if (data.user && !data.user.email_confirmed_at) {
      throw new Error("Email não confirmado. Por favor, verifique sua caixa de entrada.");
    }
    
    if (data.user) {
      if (navigate) navigate("/");
      toast.success("Login realizado com sucesso!");
      return data;
    }
  };

  const signUp = async (email: string, password: string) => {
    // Verifica se o email está na lista de autorizados
    if (!AUTHORIZED_EMAILS.includes(email.toLowerCase())) {
      throw new Error("Apenas emails autorizados podem se cadastrar no sistema");
    }
    
    // Extract username from the email (part before @)
    const username = email.split('@')[0];
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: {
          username: username, // Add username to the user metadata
        }
      }
    });

    if (error) {
      console.error("Signup error:", error);
      if (error.message.includes("User already registered")) {
        throw new Error("Este email já está cadastrado");
      } else {
        throw error;
      }
    }
    
    return data;
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      if (navigate) navigate("/auth");
      toast.success("Logout realizado com sucesso!");
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error("Erro ao fazer logout");
    }
  };

  const resendVerificationEmail = async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
      }
    });

    if (error) {
      console.error("Error resending verification email:", error);
      throw error;
    }

    return true;
  };

  // Add a method to enable MFA (multi-factor authentication)
  const setupMFA = async () => {
    if (!user) throw new Error("Usuário não está autenticado");
    
    // This would typically redirect to Supabase's MFA setup page
    // But since we're using a custom approach, we'll just redirect to auth settings
    if (navigate) navigate('/auth/mfa');
    return true;
  };

  return {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resendVerificationEmail,
    setupMFA
  };
};
