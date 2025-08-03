import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { X, Plus, Search, ChefHat, Carrot, Wheat, Milk, Sparkles, Leaf } from 'lucide-react';

interface IngredientSelectorProps {
  onIngredientsChange: (ingredients: string[]) => void;
  selectedIngredients: string[];
}

const ingredientCategories = {
  popular: {
    name: 'الأكثر استخداماً',
    icon: ChefHat,
    items: ['دجاج', 'أرز', 'طماطم', 'بصل', 'ثوم', 'زيت زيتون', 'ملح', 'فلفل أسود', 'بيض', 'حليب', 'جبن', 'خبز']
  },
  proteins: {
    name: 'لحوم وبروتين',
    icon: ChefHat,
    items: ['دجاج', 'لحم بقري', 'لحم غنم', 'سمك', 'جمبري', 'بيض', 'تونة', 'سردين', 'كبدة', 'لحم مفروم']
  },
  vegetables: {
    name: 'خضروات',
    icon: Carrot,
    items: ['طماطم', 'بصل', 'ثوم', 'جزر', 'بطاطس', 'كوسة', 'باذنجان', 'فلفل أحمر', 'فلفل أخضر', 'خيار', 'خس', 'سبانخ', 'ملفوف', 'قرنبيط', 'بروكولي']
  },
  grains: {
    name: 'حبوب ونشويات',
    icon: Wheat,
    items: ['أرز', 'أرز بسمتي', 'كسكس', 'برغل', 'شعير', 'معكرونة', 'دقيق', 'سميد', 'خبز', 'رقاق', 'بطاطا حلوة']
  },
  dairy: {
    name: 'ألبان وأجبان',
    icon: Milk,
    items: ['حليب', 'جبن', 'جبن مغربي', 'زبدة', 'كريمة طبخ', 'جبن أبيض', 'لبن رائب']
  },
  spices: {
    name: 'بهارات وتوابل',
    icon: Sparkles,
    items: ['ملح', 'فلفل أسود', 'كمون', 'قرفة', 'هيل', 'زنجبيل', 'كركم', 'بابريكا', 'رأس الحانوت', 'الشريحة', 'فلفل حار']
  },
  herbs: {
    name: 'أعشاب وخضار ورقية',
    icon: Leaf,
    items: ['بقدونس', 'كزبرة', 'نعناع', 'ريحان', 'زعتر', 'شبت', 'معدنوس']
  }
};

export const IngredientSelector: React.FC<IngredientSelectorProps> = ({
  onIngredientsChange,
  selectedIngredients
}) => {
  const [customIngredient, setCustomIngredient] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [openSections, setOpenSections] = useState<string[]>(['popular']);

  const addIngredient = (ingredient: string) => {
    if (!selectedIngredients.includes(ingredient)) {
      const newIngredients = [...selectedIngredients, ingredient];
      onIngredientsChange(newIngredients);
    }
  };

  const removeIngredient = (ingredient: string) => {
    const newIngredients = selectedIngredients.filter(item => item !== ingredient);
    onIngredientsChange(newIngredients);
  };

  const addCustomIngredient = () => {
    if (customIngredient.trim() && !selectedIngredients.includes(customIngredient.trim())) {
      addIngredient(customIngredient.trim());
      setCustomIngredient('');
    }
  };

  const toggleSection = (section: string) => {
    setOpenSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  // Get all ingredients for search
  const allIngredients = Object.values(ingredientCategories).flatMap(category => category.items);
  const filteredIngredients = searchTerm 
    ? allIngredients.filter(ingredient => ingredient.includes(searchTerm))
    : [];

  return (
    <Card className="p-6 arabic">
      <h3 className="text-xl font-semibold mb-4 text-center">
        شنو عندك في المطبخ؟
      </h3>
      
      {/* Selected Ingredients */}
      {selectedIngredients.length > 0 && (
        <div className="mb-6">
          <h4 className="text-sm font-medium mb-2">المكونات المختارة:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedIngredients.map((ingredient) => (
              <Badge
                key={ingredient}
                variant="secondary"
                className="flex items-center gap-1 bg-gradient-primary text-white hover:bg-gradient-accent"
              >
                {ingredient}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => removeIngredient(ingredient)}
                />
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Search and Custom Ingredient Input */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ابحث عن مكون..."
            className="pl-10"
          />
        </div>
        
        <div className="flex gap-2">
          <Input
            value={customIngredient}
            onChange={(e) => setCustomIngredient(e.target.value)}
            placeholder="أضف مكون مخصص..."
            className="flex-1"
            onKeyPress={(e) => e.key === 'Enter' && addCustomIngredient()}
          />
          <Button
            onClick={addCustomIngredient}
            size="sm"
            className="bg-gradient-primary hover:bg-gradient-accent transition-all duration-300"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Search Results */}
      {searchTerm && (
        <div className="mb-6">
          <h4 className="text-lg font-medium mb-3 flex items-center gap-2">
            <Search className="h-5 w-5" />
            نتائج البحث ({filteredIngredients.length}):
          </h4>
          {filteredIngredients.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredIngredients.map((ingredient) => (
                <Button
                  key={ingredient}
                  variant={selectedIngredients.includes(ingredient) ? "default" : "outline"}
                  size="sm"
                  className={`text-sm transition-all duration-300 transform hover:scale-105 ${
                    selectedIngredients.includes(ingredient)
                      ? 'bg-gradient-primary hover:bg-gradient-accent text-white shadow-lg'
                      : 'hover:bg-gradient-secondary hover:shadow-md'
                  }`}
                  onClick={() => 
                    selectedIngredients.includes(ingredient)
                      ? removeIngredient(ingredient)
                      : addIngredient(ingredient)
                  }
                >
                  {ingredient}
                </Button>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-4">
              لا توجد مكونات تطابق البحث
            </p>
          )}
        </div>
      )}

      {/* Category Sections */}
      {!searchTerm && (
        <div className="space-y-4">
          {Object.entries(ingredientCategories).map(([key, category]) => {
            const Icon = category.icon;
            const isOpen = openSections.includes(key);
            
            return (
              <Collapsible key={key} open={isOpen} onOpenChange={() => toggleSection(key)}>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between p-4 h-auto hover:bg-gradient-secondary transition-all duration-300"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-primary" />
                      <span className="text-lg font-medium">{category.name}</span>
                      <Badge variant="secondary" className="text-xs">
                        {category.items.length}
                      </Badge>
                    </div>
                    <div className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                      ⌄
                    </div>
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-2">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-4 bg-gradient-to-r from-warm-cream to-background rounded-lg">
                    {category.items.map((ingredient) => (
                      <Button
                        key={ingredient}
                        variant={selectedIngredients.includes(ingredient) ? "default" : "outline"}
                        size="sm"
                        className={`text-sm transition-all duration-300 transform hover:scale-105 ${
                          selectedIngredients.includes(ingredient)
                            ? 'bg-gradient-primary hover:bg-gradient-accent text-white shadow-lg'
                            : 'hover:bg-gradient-secondary hover:shadow-md'
                        }`}
                        onClick={() => 
                          selectedIngredients.includes(ingredient)
                            ? removeIngredient(ingredient)
                            : addIngredient(ingredient)
                        }
                      >
                        {ingredient}
                      </Button>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      )}
    </Card>
  );
};