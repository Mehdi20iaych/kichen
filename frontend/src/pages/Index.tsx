import React, { useState, useEffect } from 'react';
import { ChefHatIcon } from '@/components/ui/chef-hat';
import { IngredientSelector } from '@/components/IngredientSelector';
import { PreferencesForm } from '@/components/PreferencesForm';
import { RecipeCard } from '@/components/RecipeCard';
import { AuthForm } from '@/components/AuthForm';
import { UserProfile } from '@/components/UserProfile';
import { MealHistoryModal } from '@/components/MealHistoryModal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useMealHistory } from '@/hooks/useMealHistory';
import { GeminiService, type Recipe } from '@/services/geminiService';
import { Loader2, Sparkles, Utensils, ArrowRight, ArrowLeft, Settings } from 'lucide-react';

const Index = () => {
  // Persist state using localStorage
  const [step, setStep] = useState(() => {
    const saved = localStorage.getItem('currentStep');
    return saved ? parseInt(saved) : 1;
  });
  
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(() => {
    const saved = localStorage.getItem('selectedIngredients');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem('preferences');
    return saved ? JSON.parse(saved) : {};
  });
  
  const [quickDietType, setQuickDietType] = useState(() => {
    const saved = localStorage.getItem('quickDietType');
    return saved || 'maintain_weight';
  });
  
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const { toast } = useToast();
  const { user, login, logout, loading: authLoading } = useAuth();
  const { mealHistory, addToHistory, getRecentMealNames } = useMealHistory(user?.id || null);

  const geminiService = new GeminiService();

  // Save state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('currentStep', step.toString());
  }, [step]);

  useEffect(() => {
    localStorage.setItem('selectedIngredients', JSON.stringify(selectedIngredients));
  }, [selectedIngredients]);

  useEffect(() => {
    localStorage.setItem('preferences', JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem('quickDietType', quickDietType);
  }, [quickDietType]);

  // Clear session data on logout
  const handleLogout = () => {
    localStorage.removeItem('currentStep');
    localStorage.removeItem('selectedIngredients');
    localStorage.removeItem('preferences');
    localStorage.removeItem('quickDietType');
    logout();
  };

  // Show auth form if not logged in
  if (!user) {
    return <AuthForm onLogin={(firstName, lastName) => login(firstName, lastName)} loading={authLoading} />;
  }

  const handleNext = () => {
    if (step === 1 && selectedIngredients.length === 0) {
      toast({
        title: "تنبيه",
        description: "يرجى اختيار المكونات المتوفرة لديك أولاً",
        variant: "destructive"
      });
      return;
    }
    setIsAnimating(true);
    setTimeout(() => {
      setStep(step + 1);
      setIsAnimating(false);
    }, 300);
  };

  const handlePrevious = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setStep(step - 1);
      setIsAnimating(false);
    }, 300);
  };

  const handleGetRecipes = async () => {
    setLoading(true);
    try {
      // Get recent meals to avoid repetition
      const recentMeals = getRecentMealNames();
      
      // Merge quick diet type with preferences
      const mergedPreferences = {
        ...preferences,
        dietType: quickDietType
      };
      
      const recipesData = await geminiService.getRecipeSuggestions(
        selectedIngredients, 
        mergedPreferences, 
        recentMeals
      );
      setRecipes(recipesData);
      setStep(3);
      
      // Add the first recipe to history automatically
      if (recipesData.length > 0) {
        await addToHistory(recipesData[0], selectedIngredients, mergedPreferences);
      }
      
      toast({
        title: "نجح!",
        description: `تم العثور على ${recipesData.length} وصفة جديدة مناسبة لك`,
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "خطأ",
        description: "حدث خطأ في الحصول على الوصفات. يرجى المحاولة مرة أخرى.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStartOver = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setStep(1);
      setSelectedIngredients([]);
      setPreferences({});
      setRecipes([]);
      setFollowUpQuestion('');
      // Clear localStorage
      localStorage.removeItem('currentStep');
      localStorage.removeItem('selectedIngredients');
      localStorage.removeItem('preferences');
      setIsAnimating(false);
    }, 300);
  };

  const generateHeroImage = async () => {
    // This would generate a beautiful hero image, but for now we'll use emoji
    return "🍽️";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-cream to-background">
      {/* Header */}
      <header className="py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* User Profile and Quick Diet Selector */}
          <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <UserProfile
              username={user.username}
              mealCount={mealHistory.length}
              onLogout={handleLogout}
              onViewHistory={() => setShowHistory(true)}
            />
            
            {/* Quick Diet Type Selector */}
            <Card className="p-3 bg-gradient-secondary border-none">
              <div className="flex items-center gap-3">
                <Settings className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium arabic">نوع النظام:</span>
                <Select value={quickDietType} onValueChange={setQuickDietType}>
                  <SelectTrigger className="w-40 h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lose_weight">إنقاص الوزن</SelectItem>
                    <SelectItem value="gain_weight">زيادة الوزن</SelectItem>
                    <SelectItem value="maintain_weight">الحفاظ على الوزن</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </Card>
          </div>
          
          {/* Title */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <ChefHatIcon className="h-12 w-12 text-primary float-animation" />
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                شنو ندير للعشاء؟
              </h1>
              <Sparkles className="h-8 w-8 text-golden-yellow float-animation" />
            </div>
            <p className="text-xl text-muted-foreground arabic">
              اكتشف وصفات لذيذة بناءً على المكونات المتوفرة لديك
            </p>
          </div>
        </div>
      </header>

      <main className="px-4 pb-8">
        <div className="max-w-4xl mx-auto">
          {/* Quick Stats */}
          {step === 1 && selectedIngredients.length > 0 && (
            <Card className="p-4 mb-6 bg-gradient-secondary border-none slide-in">
              <div className="text-center arabic">
                <p className="text-sm text-muted-foreground">
                  تم اختيار <span className="font-bold text-primary">{selectedIngredients.length}</span> مكون
                </p>
              </div>
            </Card>
          )}
          {/* Progress Indicator */}
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-4">
              {[1, 2, 3].map((stepNumber) => (
                <React.Fragment key={stepNumber}>
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-semibold
                    ${step >= stepNumber 
                      ? 'bg-gradient-primary text-white' 
                      : 'bg-muted text-muted-foreground'
                    }
                  `}>
                    {stepNumber}
                  </div>
                  {stepNumber < 3 && (
                    <div className={`w-8 h-1 rounded ${
                      step > stepNumber ? 'bg-gradient-primary' : 'bg-muted'
                    }`} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 transform scale-95' : 'opacity-100 transform scale-100'}`}>
            {step === 1 && (
              <div className="space-y-6">
                <IngredientSelector
                  selectedIngredients={selectedIngredients}
                  onIngredientsChange={setSelectedIngredients}
                />
                <div className="text-center">
                  <Button
                    onClick={handleNext}
                    className="bg-gradient-primary hover:bg-gradient-accent text-white px-8 py-3 text-lg pulse-glow transition-all duration-300"
                    disabled={selectedIngredients.length === 0}
                  >
                    التالي <ArrowLeft className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <PreferencesForm
                  preferences={preferences}
                  onPreferencesChange={setPreferences}
                  onGetRecipes={handleGetRecipes}
                  loading={loading}
                />
                <div className="text-center">
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    className="mr-4 hover:bg-gradient-secondary transition-all duration-300"
                  >
                    <ArrowRight className="ml-2 h-4 w-4" />
                    السابق
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                {/* Header */}
                <Card className="p-6 text-center arabic bg-gradient-secondary border-none slide-in">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Sparkles className="h-6 w-6 text-golden-yellow" />
                    <h2 className="text-2xl font-bold text-primary">
                      وصفاتك المقترحة!
                    </h2>
                    <Sparkles className="h-6 w-6 text-golden-yellow" />
                  </div>
                  <p className="text-muted-foreground">
                    وجدنا لك <span className="font-bold text-primary">{recipes.length}</span> وصفة رائعة باستخدام المكونات المتوفرة لديك
                  </p>
                </Card>

                {/* Loading State */}
                {loading && (
                  <Card className="p-8 text-center">
                    <div className="space-y-4">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded shimmer"></div>
                        <div className="h-4 bg-muted rounded shimmer w-3/4 mx-auto"></div>
                      </div>
                      <p className="text-lg text-muted-foreground">جاري البحث عن أفضل الوصفات لك...</p>
                    </div>
                  </Card>
                )}

                {/* Recipes */}
                {recipes.length > 0 && (
                  <div className={`grid gap-6 ${
                    recipes.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' :
                    recipes.length === 2 ? 'grid-cols-1 lg:grid-cols-2' :
                    recipes.length === 3 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' :
                    'grid-cols-1 md:grid-cols-2 lg:grid-cols-2'
                  }`}>
                    {recipes.map((recipe, index) => (
                      <div key={index} className="slide-in" style={{ animationDelay: `${index * 0.1}s` }}>
                        <RecipeCard recipe={recipe} />
                      </div>
                    ))}
                  </div>
                )}

                {/* Start Over Button */}
                <div className="text-center">
                  <Button
                    onClick={handleStartOver}
                    variant="outline"
                    className="bg-gradient-secondary hover:bg-gradient-accent transition-all duration-300 transform hover:scale-105"
                  >
                    <Utensils className="ml-2 h-4 w-4" />
                    ابحث عن وصفات أخرى
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-4 mt-12 bg-gradient-secondary">
        <div className="max-w-4xl mx-auto text-center arabic">
          <p className="text-muted-foreground">
          مدعوم بالذكاء الاصطناعي من Google Gemini 🤖✨
        </p>
      </div>
    </footer>

    {/* Meal History Modal */}
    {showHistory && (
      <MealHistoryModal
        mealHistory={mealHistory}
        onClose={() => setShowHistory(false)}
      />
    )}
    </div>
  );
};

export default Index;