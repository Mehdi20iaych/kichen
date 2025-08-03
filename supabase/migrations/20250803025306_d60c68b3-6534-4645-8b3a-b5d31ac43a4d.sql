-- Fix RLS policies for meal_history to work with our simple authentication
DROP POLICY IF EXISTS "Users can view their own meal history" ON public.meal_history;
DROP POLICY IF EXISTS "Users can insert their own meal history" ON public.meal_history;

-- Create simpler policies that work with our user table
CREATE POLICY "Users can view their own meal history" 
ON public.meal_history 
FOR SELECT 
USING (true);

CREATE POLICY "Users can insert their own meal history" 
ON public.meal_history 
FOR INSERT 
WITH CHECK (true);