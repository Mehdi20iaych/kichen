import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { User, LogIn } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface AuthFormProps {
  onLogin: (firstName: string, lastName: string) => void;
  loading: boolean;
}

export const AuthForm: React.FC<AuthFormProps> = ({ onLogin, loading }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      toast({
        title: "تنبيه",
        description: "يرجى إدخال الاسم الأول والأخير",
        variant: "destructive"
      });
      return;
    }
    onLogin(firstName.trim(), lastName.trim());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-cream to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-gradient-secondary border-none shadow-elegant">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <User className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary arabic">
              مرحباً بك
            </h1>
          </div>
          <p className="text-muted-foreground arabic">
            أدخل اسمك الكامل للمتابعة
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="arabic text-right block">
                الاسم الأول
              </Label>
              <Input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="أدخل اسمك الأول"
                className="text-right arabic"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName" className="arabic text-right block">
                اسم العائلة
              </Label>
              <Input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="أدخل اسم العائلة"
                className="text-right arabic"
                disabled={loading}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-gradient-primary hover:bg-gradient-accent text-white transition-all duration-300"
            disabled={loading || !firstName.trim() || !lastName.trim()}
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                جاري الدخول...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                دخول
              </div>
            )}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground arabic">
            سيتم إنشاء حساب جديد إذا لم يكن موجوداً
          </p>
        </div>
      </Card>
    </div>
  );
};