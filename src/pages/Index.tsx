import React, { useState } from 'react';
import { ChefHatIcon } from '@/components/ui/chef-hat';
import { IngredientSelector } from '@/components/IngredientSelector';
import { PreferencesForm } from '@/components/PreferencesForm';
import { RecipeCard } from '@/components/RecipeCard';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { GeminiService, type Recipe } from '@/services/geminiService';
import { Loader2, Sparkles, Utensils } from 'lucide-react';

const Index = () => {
  const [step, setStep] = useState(1);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [preferences, setPreferences] = useState({});
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const { toast } = useToast();

  const geminiService = new GeminiService();

  const handleNext = () => {
    if (step === 1 && selectedIngredients.length === 0) {
      toast({
        title: "تنبيه",
        description: "يرجى اختيار المكونات المتوفرة لديك أولاً",
        variant: "destructive"
      });
      return;
    }
    setStep(step + 1);
  };

  const handleGetRecipes = async () => {
    setLoading(true);
    try {
      const recipesData = await geminiService.getRecipeSuggestions(selectedIngredients, preferences);
      setRecipes(recipesData);
      setStep(3);
      
      toast({
        title: "نجح!",
        description: `تم العثور على ${recipesData.length} وصفة مناسبة لك`,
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
    setStep(1);
    setSelectedIngredients([]);
    setPreferences({});
    setRecipes([]);
    setFollowUpQuestion('');
  };

  const generateHeroImage = async () => {
    // This would generate a beautiful hero image, but for now we'll use emoji
    return "🍽️";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-warm-cream to-background">
      {/* Header */}
      <header className="py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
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
      </header>

      <main className="px-4 pb-8">
        <div className="max-w-4xl mx-auto">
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
          {step === 1 && (
            <div className="space-y-6">
              <IngredientSelector
                selectedIngredients={selectedIngredients}
                onIngredientsChange={setSelectedIngredients}
              />
              <div className="text-center">
                <Button
                  onClick={handleNext}
                  className="bg-gradient-primary hover:bg-gradient-accent text-white px-8 py-3 text-lg"
                  disabled={selectedIngredients.length === 0}
                >
                  التالي <Utensils className="ml-2 h-5 w-5" />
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
                  onClick={() => setStep(1)}
                  className="mr-4"
                >
                  السابق
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              {/* Header */}
              <Card className="p-6 text-center arabic">
                <h2 className="text-2xl font-bold text-primary mb-2">
                  وصفاتك المقترحة! 🎉
                </h2>
                <p className="text-muted-foreground">
                  وجدنا لك {recipes.length} وصفة رائعة باستخدام المكونات المتوفرة لديك
                </p>
              </Card>

              {/* Loading State */}
              {loading && (
                <Card className="p-8 text-center">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                  <p className="text-lg text-muted-foreground">جاري البحث عن أفضل الوصفات لك...</p>
                </Card>
              )}

              {/* Recipes */}
              {recipes.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recipes.map((recipe, index) => (
                    <RecipeCard key={index} recipe={recipe} />
                  ))}
                </div>
              )}

              {/* Start Over Button */}
              <div className="text-center">
                <Button
                  onClick={handleStartOver}
                  variant="outline"
                  className="bg-gradient-secondary hover:bg-gradient-accent"
                >
                  ابحث عن وصفات أخرى
                </Button>
              </div>
            </div>
          )}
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
    </div>
  );
};

export default Index;