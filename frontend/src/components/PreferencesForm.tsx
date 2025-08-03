import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PreferencesFormProps {
  preferences: {
    mealType?: string;
    cuisine?: string;
    difficulty?: string;
    time?: string;
    servings?: number;
    dietType?: string;
  };
  onPreferencesChange: (preferences: any) => void;
  onGetRecipes: () => void;
  loading: boolean;
}

export const PreferencesForm: React.FC<PreferencesFormProps> = ({
  preferences,
  onPreferencesChange,
  onGetRecipes,
  loading
}) => {
  const updatePreference = (key: string, value: string | number) => {
    onPreferencesChange({
      ...preferences,
      [key]: value
    });
  };

  return (
    <Card className="p-6 arabic">
      <h3 className="text-xl font-semibold mb-4 text-center">
        حدد تفضيلاتك
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Diet Type */}
        <div>
          <label className="block text-sm font-medium mb-2">نوع النظام الغذائي</label>
          <Select onValueChange={(value) => updatePreference('dietType', value)}>
            <SelectTrigger>
              <SelectValue placeholder="اختر نوع النظام الغذائي" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lose_weight">إنقاص الوزن</SelectItem>
              <SelectItem value="gain_weight">زيادة الوزن</SelectItem>
              <SelectItem value="maintain_weight">الحفاظ على الوزن</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Meal Type */}
        <div>
          <label className="block text-sm font-medium mb-2">نوع الوجبة</label>
          <Select onValueChange={(value) => updatePreference('mealType', value)}>
            <SelectTrigger>
              <SelectValue placeholder="اختر نوع الوجبة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="breakfast">فطار</SelectItem>
              <SelectItem value="lunch">غدا</SelectItem>
              <SelectItem value="dinner">عشا</SelectItem>
              <SelectItem value="snack">وجبة خفيفة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Cuisine Type */}
        <div>
          <label className="block text-sm font-medium mb-2">نوع المطبخ</label>
          <Select onValueChange={(value) => updatePreference('cuisine', value)}>
            <SelectTrigger>
              <SelectValue placeholder="اختر نوع المطبخ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="arabic">عربي</SelectItem>
              <SelectItem value="levantine">شامي</SelectItem>
              <SelectItem value="gulf">خليجي</SelectItem>
              <SelectItem value="moroccan">مغربي</SelectItem>
              <SelectItem value="egyptian">مصري</SelectItem>
              <SelectItem value="international">عالمي</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Difficulty */}
        <div>
          <label className="block text-sm font-medium mb-2">مستوى الصعوبة</label>
          <Select onValueChange={(value) => updatePreference('difficulty', value)}>
            <SelectTrigger>
              <SelectValue placeholder="اختر مستوى الصعوبة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">سهل</SelectItem>
              <SelectItem value="medium">متوسط</SelectItem>
              <SelectItem value="hard">صعب</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Cooking Time */}
        <div>
          <label className="block text-sm font-medium mb-2">وقت الطبخ</label>
          <Select onValueChange={(value) => updatePreference('time', value)}>
            <SelectTrigger>
              <SelectValue placeholder="اختر وقت الطبخ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 دقيقة</SelectItem>
              <SelectItem value="30">30 دقيقة</SelectItem>
              <SelectItem value="60">ساعة</SelectItem>
              <SelectItem value="120">ساعتين</SelectItem>
              <SelectItem value="more">أكثر من ساعتين</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Servings */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">عدد الأشخاص</label>
          <Select onValueChange={(value) => updatePreference('servings', parseInt(value))}>
            <SelectTrigger>
              <SelectValue placeholder="اختر عدد الأشخاص" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">شخص واحد</SelectItem>
              <SelectItem value="2">شخصين</SelectItem>
              <SelectItem value="4">4 أشخاص</SelectItem>
              <SelectItem value="6">6 أشخاص</SelectItem>
              <SelectItem value="8">8 أشخاص أو أكثر</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button
        onClick={onGetRecipes}
        disabled={loading}
        className="w-full bg-gradient-primary hover:bg-gradient-accent text-white font-semibold py-3 text-lg pulse-glow"
      >
        {loading ? 'جاري البحث عن الوصفات...' : 'اقترح لي وصفات! 🍽️'}
      </Button>
    </Card>
  );
};