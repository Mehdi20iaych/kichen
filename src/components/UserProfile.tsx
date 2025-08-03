import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { User, LogOut, History } from 'lucide-react';

interface UserProfileProps {
  username: string;
  mealCount: number;
  onLogout: () => void;
  onViewHistory: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ 
  username, 
  mealCount, 
  onLogout, 
  onViewHistory 
}) => {
  return (
    <Card className="p-4 bg-gradient-secondary border-none slide-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-white" />
          </div>
          <div className="arabic">
            <h3 className="font-semibold text-primary">{username}</h3>
            <p className="text-sm text-muted-foreground">
              {mealCount} وصفة محفوظة
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onViewHistory}
            className="hover:bg-gradient-secondary transition-all duration-300"
          >
            <History className="h-4 w-4 ml-1" />
            التاريخ
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            className="hover:bg-destructive hover:text-destructive-foreground transition-all duration-300"
          >
            <LogOut className="h-4 w-4 ml-1" />
            خروج
          </Button>
        </div>
      </div>
    </Card>
  );
};