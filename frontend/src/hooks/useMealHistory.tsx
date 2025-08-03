import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import type { Recipe } from '@/services/geminiService';

interface MealHistory {
  id: string;
  recipe_name: string;
  ingredients: string[];
  preferences: any;
  created_at: string;
}

export const useMealHistory = (userId: string | null) => {
  const [mealHistory, setMealHistory] = useState<MealHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (userId) {
      fetchMealHistory();
    }
  }, [userId]);

  const fetchMealHistory = async () => {
    if (!userId) return;

    console.log('Fetching meal history for user:', userId);
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('meal_history')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      console.log('Meal history response:', { data, error });

      if (error) throw error;
      setMealHistory(data || []);
    } catch (error) {
      console.error('Error fetching meal history:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToHistory = async (recipe: Recipe, ingredients: string[], preferences: any) => {
    if (!userId) return;

    console.log('Adding to meal history:', { userId, recipeName: recipe.name, ingredients, preferences });
    
    try {
      const { data, error } = await supabase
        .from('meal_history')
        .insert({
          user_id: userId,
          recipe_name: recipe.name,
          ingredients,
          preferences
        })
        .select();

      console.log('Insert meal history response:', { data, error });

      if (error) throw error;
      
      // Refresh history
      fetchMealHistory();
    } catch (error) {
      console.error('Error adding to meal history:', error);
      toast({
        title: "خطأ",
        description: "لم نتمكن من حفظ الوصفة في التاريخ",
        variant: "destructive"
      });
    }
  };

  const getRecentMealNames = () => {
    return mealHistory.slice(0, 10).map(meal => meal.recipe_name);
  };

  return {
    mealHistory,
    loading,
    addToHistory,
    getRecentMealNames,
    refreshHistory: fetchMealHistory
  };
};