import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, X } from 'lucide-react';

interface MealHistoryProps {
  mealHistory: Array<{
    id: string;
    recipe_name: string;
    ingredients: string[];
    created_at: string;
  }>;
  onClose: () => void;
}

export const MealHistoryModal: React.FC<MealHistoryProps> = ({ mealHistory, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-hidden bg-gradient-secondary border-none">
        <div className="p-6 border-b bg-gradient-primary text-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold arabic">تاريخ الوجبات</h2>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/20">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {mealHistory.length === 0 ? (
            <div className="text-center py-8 arabic">
              <p className="text-muted-foreground">لا توجد وجبات في التاريخ بعد</p>
            </div>
          ) : (
            <div className="space-y-4">
              {mealHistory.map((meal, index) => (
                <Card key={meal.id} className="p-4 hover:shadow-md transition-all duration-300">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-primary arabic">{meal.recipe_name}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {new Date(meal.created_at).toLocaleDateString('ar-EG')}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-muted-foreground arabic">المكونات المستخدمة:</p>
                      <div className="flex flex-wrap gap-1">
                        {meal.ingredients.map((ingredient, idx) => (
                          <span 
                            key={idx}
                            className="inline-block px-2 py-1 bg-primary/10 text-primary text-xs rounded-full arabic"
                          >
                            {ingredient}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {index < mealHistory.length - 1 && <Separator className="mt-4" />}
                </Card>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t bg-muted/20">
          <div className="text-center">
            <p className="text-sm text-muted-foreground arabic">
              المجموع: {mealHistory.length} وصفة
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};