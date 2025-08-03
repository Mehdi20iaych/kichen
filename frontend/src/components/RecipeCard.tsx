import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Clock, Users, ChefHat, Youtube, Instagram, Facebook, Zap, Globe, Heart, Flame } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import type { Recipe } from '@/services/geminiService';

interface RecipeCardProps {
  recipe: Recipe;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe }) => {
  const [showArabic, setShowArabic] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const { toast } = useToast();

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-mint-green text-white';
      case 'medium': return 'bg-golden-yellow text-deep-brown';
      case 'hard': return 'bg-spice-orange text-white';
      default: return 'bg-secondary';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'سهل';
      case 'medium': return 'متوسط';
      case 'hard': return 'صعب';
      default: return difficulty;
    }
  };

  const openVideoLink = (platform: string, searchTerm?: string) => {
    if (!searchTerm) return;
    
    let url = '';
    switch (platform) {
      case 'youtube':
        url = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchTerm)}`;
        break;
      case 'instagram':
        url = `https://www.instagram.com/explore/tags/${encodeURIComponent(searchTerm.replace(/\s+/g, ''))}/`;
        break;
      case 'facebook':
        url = `https://www.facebook.com/search/top?q=${encodeURIComponent(searchTerm)}`;
        break;
      case 'tiktok':
        url = `https://www.tiktok.com/search?q=${encodeURIComponent(searchTerm)}`;
        break;
      case 'blog':
        url = `https://www.google.com/search?q=${encodeURIComponent(searchTerm + ' recipe blog')}`;
        break;
    }
    
    if (url) {
      window.open(url, '_blank');
    }
  };

  const toggleFavorite = () => {
    setIsFavorited(!isFavorited);
    toast({
      title: isFavorited ? "تم إزالة الوصفة من المفضلة" : "تم إضافة الوصفة للمفضلة",
      description: isFavorited ? "يمكنك إضافتها مرة أخرى لاحقاً" : "يمكنك العثور عليها في المفضلة",
    });
  };

  const getCalorieColor = (percentage: number) => {
    if (percentage <= 20) return 'text-mint-green';
    if (percentage <= 35) return 'text-golden-yellow';
    return 'text-spice-orange';
  };

  const getCalorieBadgeColor = (percentage: number) => {
    if (percentage <= 20) return 'bg-mint-green text-white';
    if (percentage <= 35) return 'bg-golden-yellow text-deep-brown';
    return 'bg-spice-orange text-white';
  };

  return (
    <Card className="p-6 arabic hover:shadow-xl transition-all duration-500 transform hover:scale-[1.02] slide-in group">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-primary mb-2 group-hover:text-spice-orange transition-colors">
            {showArabic ? recipe.nameArabic : recipe.name}
          </h3>
          <p className="text-muted-foreground">
            {showArabic ? recipe.descriptionArabic : recipe.description}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFavorite}
            className={`transition-all duration-300 ${
              isFavorited ? 'text-red-500 border-red-500 hover:bg-red-50' : 'hover:text-red-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowArabic(!showArabic)}
            className="hover:bg-gradient-secondary transition-all duration-300"
          >
            {showArabic ? 'EN' : 'عربي'}
          </Button>
        </div>
      </div>

      {/* Recipe Info */}
      <div className="flex flex-wrap gap-4 mb-4">
        <div className="flex items-center gap-1 text-sm">
          <Clock className="h-4 w-4 text-primary" />
          <span>{recipe.cookingTime}</span>
        </div>
        <div className="flex items-center gap-1 text-sm">
          <Users className="h-4 w-4 text-primary" />
          <span>{recipe.servings} أشخاص</span>
        </div>
        <div className="flex items-center gap-1 text-sm">
          <Flame className={`h-4 w-4 ${getCalorieColor(recipe.caloriesPercentage)}`} />
          <span className={getCalorieColor(recipe.caloriesPercentage)}>
            {recipe.calories} سعرة حرارية
          </span>
        </div>
        <Badge className={`${getDifficultyColor(recipe.difficulty)} transition-all duration-300 hover:scale-105`}>
          <ChefHat className="h-3 w-3 ml-1" />
          {getDifficultyText(recipe.difficulty)}
        </Badge>
        <Badge className={`${getCalorieBadgeColor(recipe.caloriesPercentage)} transition-all duration-300 hover:scale-105`}>
          <Flame className="h-3 w-3 ml-1" />
          {recipe.caloriesPercentage}% من احتياجك اليومي
        </Badge>
      </div>

      <Separator className="my-4" />

      {/* Ingredients */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2 text-primary">المكونات:</h4>
        <ul className="space-y-1">
          {(showArabic ? recipe.ingredientsArabic : recipe.ingredients).map((ingredient, index) => (
            <li key={index} className="text-sm flex items-center gap-2">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              {ingredient}
            </li>
          ))}
        </ul>
      </div>

      <Separator className="my-4" />

      {/* Instructions */}
      <div className="mb-4">
        <h4 className="font-semibold mb-2 text-primary">طريقة التحضير:</h4>
        <ol className="space-y-2">
          {(showArabic ? recipe.instructionsArabic : recipe.instructions).map((instruction, index) => (
            <li key={index} className="text-sm flex gap-3">
              <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span className="flex-1">{instruction}</span>
            </li>
          ))}
        </ol>
      </div>

      <Separator className="my-4" />

      {/* Video Links */}
      <div>
        <h4 className="font-semibold mb-3 text-primary flex items-center gap-2">
          <Globe className="h-4 w-4" />
          شاهد الفيديوهات:
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {recipe.videoLinks.youtube && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 hover:bg-red-50 hover:border-red-300"
              onClick={() => openVideoLink('youtube', recipe.videoLinks.youtube)}
            >
              <Youtube className="h-4 w-4 text-red-600" />
              يوتيوب
            </Button>
          )}
          {recipe.videoLinks.instagram && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 hover:bg-pink-50 hover:border-pink-300"
              onClick={() => openVideoLink('instagram', recipe.videoLinks.instagram)}
            >
              <Instagram className="h-4 w-4 text-pink-600" />
              انستغرام
            </Button>
          )}
          {recipe.videoLinks.facebook && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 hover:bg-blue-50 hover:border-blue-300"
              onClick={() => openVideoLink('facebook', recipe.videoLinks.facebook)}
            >
              <Facebook className="h-4 w-4 text-blue-600" />
              فيسبوك
            </Button>
          )}
          {recipe.videoLinks.tiktok && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 hover:bg-gray-50 hover:border-gray-300"
              onClick={() => openVideoLink('tiktok', recipe.videoLinks.tiktok)}
            >
              <Zap className="h-4 w-4 text-gray-600" />
              تيك توك
            </Button>
          )}
          {recipe.videoLinks.blog && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 hover:bg-green-50 hover:border-green-300"
              onClick={() => openVideoLink('blog', recipe.videoLinks.blog)}
            >
              <Globe className="h-4 w-4 text-green-600" />
              مدونات
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};