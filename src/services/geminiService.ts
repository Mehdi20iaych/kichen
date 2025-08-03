import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyDKYf4IVtHjOz2NDPGptexqQspDZ7OdljY";
const genAI = new GoogleGenerativeAI(API_KEY);

export interface Recipe {
  name: string;
  nameArabic: string;
  description: string;
  descriptionArabic: string;
  ingredients: string[];
  ingredientsArabic: string[];
  instructions: string[];
  instructionsArabic: string[];
  videoLinks: {
    youtube?: string;
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    blog?: string;
  };
  difficulty: 'easy' | 'medium' | 'hard';
  cookingTime: string;
  servings: number;
}

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  async getRecipeSuggestions(ingredients: string[], preferences: {
    mealType?: string;
    cuisine?: string;
    difficulty?: string;
    time?: string;
    servings?: number;
  }): Promise<Recipe[]> {
    const prompt = `
    Based on these available ingredients: ${ingredients.join(', ')}
    
    User preferences:
    - Meal type: ${preferences.mealType || 'any'}
    - Cuisine: ${preferences.cuisine || 'any'}
    - Difficulty: ${preferences.difficulty || 'any'}
    - Cooking time: ${preferences.time || 'any'}
    - Servings: ${preferences.servings || 'any'}

    Please suggest 3-5 Arabic/Middle Eastern recipes that can be made with these ingredients. 
    
    For each recipe, provide:
    1. Recipe name in English and Arabic
    2. Description in English and Arabic
    3. List of ingredients (from available ones) in English and Arabic
    4. Step-by-step instructions in English and Arabic
    5. Suggest relevant video links for platforms like YouTube, Instagram, Facebook, TikTok, or food blogs
    6. Difficulty level (easy/medium/hard)
    7. Cooking time
    8. Number of servings

    Format the response as a valid JSON array of recipe objects matching this structure:
    {
      "name": "Recipe Name",
      "nameArabic": "اسم الوصفة",
      "description": "Description",
      "descriptionArabic": "الوصف",
      "ingredients": ["ingredient1", "ingredient2"],
      "ingredientsArabic": ["مكون1", "مكون2"],
      "instructions": ["step1", "step2"],
      "instructionsArabic": ["خطوة1", "خطوة2"],
      "videoLinks": {
        "youtube": "search terms for youtube",
        "instagram": "search terms for instagram",
        "facebook": "search terms for facebook",
        "tiktok": "search terms for tiktok",
        "blog": "search terms for food blogs"
      },
      "difficulty": "easy",
      "cookingTime": "30 minutes",
      "servings": 4
    }

    Please provide only the JSON array without any additional text.
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Clean up the response to ensure it's valid JSON
      const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      
      const recipes = JSON.parse(cleanedText);
      return Array.isArray(recipes) ? recipes : [recipes];
    } catch (error) {
      console.error('Error getting recipe suggestions:', error);
      throw new Error('Failed to get recipe suggestions. Please try again.');
    }
  }

  async askFollowUpQuestion(ingredients: string[], previousContext?: string): Promise<string> {
    const prompt = `
    The user has these ingredients: ${ingredients.join(', ')}
    ${previousContext ? `Previous context: ${previousContext}` : ''}

    Ask a helpful follow-up question in Arabic to better understand what they want to cook. 
    Focus on:
    - What type of meal they want (breakfast, lunch, dinner, snack)
    - Preferred cuisine style
    - How much time they have
    - How many people they're cooking for
    - Any dietary restrictions or preferences

    Respond in Arabic only, keep it conversational and friendly.
    `;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error getting follow-up question:', error);
      return "ما نوع الوجبة اللي تحب تحضرها؟ فطار، غدا، عشا، وإلا وجبة خفيفة؟";
    }
  }
}