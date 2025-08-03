import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, Plus } from 'lucide-react';

interface IngredientSelectorProps {
  onIngredientsChange: (ingredients: string[]) => void;
  selectedIngredients: string[];
}

const commonIngredients = [
  'أرز', 'دجاج', 'لحم', 'سمك', 'بيض', 'حليب', 'جبن', 'خبز',
  'طماطم', 'بصل', 'ثوم', 'جزر', 'بطاطس', 'خيار', 'فلفل',
  'زيت زيتون', 'ملح', 'فلفل أسود', 'كمون', 'قرفة', 'هيل',
  'رز بسمتي', 'معكرونة', 'عدس', 'حمص', 'فول', 'زبدة',
  'سكر', 'دقيق', 'خل', 'ليمون', 'بقدونس', 'نعناع'
];

export const IngredientSelector: React.FC<IngredientSelectorProps> = ({
  onIngredientsChange,
  selectedIngredients
}) => {
  const [customIngredient, setCustomIngredient] = useState('');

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

      {/* Custom Ingredient Input */}
      <div className="mb-6">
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
            className="bg-gradient-primary hover:bg-gradient-accent"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Common Ingredients */}
      <div>
        <h4 className="text-sm font-medium mb-3">مكونات شائعة:</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {commonIngredients.map((ingredient) => (
            <Button
              key={ingredient}
              variant={selectedIngredients.includes(ingredient) ? "default" : "outline"}
              size="sm"
              className={`text-sm ${
                selectedIngredients.includes(ingredient)
                  ? 'bg-gradient-primary hover:bg-gradient-accent text-white'
                  : 'hover:bg-gradient-secondary'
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
      </div>
    </Card>
  );
};