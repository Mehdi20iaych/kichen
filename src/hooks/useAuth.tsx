import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface User {
  id: string;
  username: string;
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Check for stored user
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (firstName: string, lastName: string) => {
    const username = `${firstName} ${lastName}`;
    setLoading(true);
    try {
      // Check if user exists
      const { data: existingUser, error: fetchError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .maybeSingle();

      if (fetchError) throw fetchError;

      let userData: User;

      if (existingUser) {
        // User exists
        userData = existingUser;
        toast({
          title: "أهلاً وسهلاً!",
          description: `مرحباً بعودتك ${firstName}`,
        });
      } else {
        // Create new user
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({ username })
          .select()
          .single();

        if (createError) throw createError;
        
        userData = newUser;
        toast({
          title: "حساب جديد!",
          description: `تم إنشاء حسابك بنجاح ${firstName}`,
        });
      }

      // Note: For simplicity, we'll skip the RLS config for now

      setUser(userData);
      localStorage.setItem('currentUser', JSON.stringify(userData));
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ في تسجيل الدخول. يرجى المحاولة مرة أخرى.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
    toast({
      title: "تم تسجيل الخروج",
      description: "نراك قريباً!",
    });
  };

  return { user, login, logout, loading };
};