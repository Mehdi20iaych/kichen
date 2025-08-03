-- Create a simple users table for username-only auth
CREATE TABLE public.users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
CREATE POLICY "Users can view all usernames" 
ON public.users 
FOR SELECT 
USING (true);

CREATE POLICY "Users can insert their own record" 
ON public.users 
FOR INSERT 
WITH CHECK (true);

-- Create meal history table
CREATE TABLE public.meal_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipe_name TEXT NOT NULL,
  ingredients TEXT[] NOT NULL,
  preferences JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on meal history
ALTER TABLE public.meal_history ENABLE ROW LEVEL SECURITY;

-- Create policies for meal history
CREATE POLICY "Users can view their own meal history" 
ON public.meal_history 
FOR SELECT 
USING (user_id IN (SELECT id FROM public.users WHERE username = current_setting('app.current_username', true)));

CREATE POLICY "Users can insert their own meal history" 
ON public.meal_history 
FOR INSERT 
WITH CHECK (user_id IN (SELECT id FROM public.users WHERE username = current_setting('app.current_username', true)));

-- Create trigger for updating timestamps
CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();