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

  async getRecipeSuggestions(
    ingredients: string[], 
    preferences: any, 
    excludeRecipes: string[] = []
  ): Promise<Recipe[]> {
    const prompt = this.buildPrompt(ingredients, preferences, excludeRecipes);
    
    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseRecipes(text);
    } catch (error) {
      console.error('Error generating recipes:', error);
      throw new Error('Failed to generate recipe suggestions');
    }
  }

  private buildPrompt(ingredients: string[], preferences: any, excludeRecipes: string[] = []): string {
    const ingredientsList = ingredients.join(', ');
    
    let prompt = `أريد منك أن تقترح عليّ 4-5 وصفات طعام باللغة العربية باستخدام هذه المكونات: ${ingredientsList}.

المتطلبات:
- استخدم فقط المكونات المتوفرة أو المكونات الأساسية الشائعة
- اكتب الوصفات باللغة العربية
- قدم خطوات واضحة ومفصلة
- اقترح روابط فيديو تعليمية (يوتيوب، انستغرام، فيسبوك، تيك توك)`;

    if (excludeRecipes.length > 0) {
      prompt += `\n- تجنب اقتراح هذه الوصفات التي تم تحضيرها مؤخراً: ${excludeRecipes.join(', ')}`;
    }

    prompt += `\n\nتفضيلات المستخدم:`;

    if (preferences.mealType) {
      prompt += `\n- نوع الوجبة: ${preferences.mealType}`;
    }
    if (preferences.cuisine) {
      prompt += `\n- نوع المطبخ: ${preferences.cuisine}`;
    }
    if (preferences.difficulty) {
      prompt += `\n- مستوى الصعوبة: ${preferences.difficulty}`;
    }
    if (preferences.cookingTime) {
      prompt += `\n- وقت الطبخ: ${preferences.cookingTime}`;
    }
    if (preferences.servings) {
      prompt += `\n- عدد الأشخاص: ${preferences.servings}`;
    }
    if (preferences.dietaryRestrictions && preferences.dietaryRestrictions.length > 0) {
      prompt += `\n- قيود غذائية: ${preferences.dietaryRestrictions.join(', ')}`;
    }

    prompt += `

يرجى تنسيق الإجابة كما يلي لكل وصفة:

**اسم الوصفة:** [اسم الوصفة]
**المكونات:** [قائمة المكونات]
**طريقة التحضير:** [خطوات التحضير بالتفصيل]
**وقت التحضير:** [الوقت المطلوب]
**عدد الأشخاص:** [عدد الأشخاص]
**روابط الفيديو:** [روابط يوتيوب أو منصات أخرى ذات صلة]

---`;

    return prompt;
  }

  private parseRecipes(text: string): Recipe[] {
    const recipes: Recipe[] = [];
    const recipeBlocks = text.split('---').filter(block => block.trim());

    for (const block of recipeBlocks) {
      try {
        const recipe = this.parseRecipeBlock(block);
        if (recipe) {
          recipes.push(recipe);
        }
      } catch (error) {
        console.error('Error parsing recipe block:', error);
      }
    }

    return recipes.length > 0 ? recipes : this.getFallbackRecipes();
  }

  private parseRecipeBlock(block: string): Recipe | null {
    const lines = block.split('\n').map(line => line.trim()).filter(line => line);
    
    let name = '';
    let ingredients: string[] = [];
    let instructions: string[] = [];
    let cookingTime = '30 دقيقة';
    let servings = 4;
    
    for (const line of lines) {
      if (line.includes('**اسم الوصفة:**')) {
        name = line.replace('**اسم الوصفة:**', '').trim();
      } else if (line.includes('**المكونات:**')) {
        const ingredientsText = line.replace('**المكونات:**', '').trim();
        ingredients = ingredientsText.split('،').map(ing => ing.trim()).filter(ing => ing);
      } else if (line.includes('**طريقة التحضير:**')) {
        const instructionsText = line.replace('**طريقة التحضير:**', '').trim();
        instructions = instructionsText.split('.').map(inst => inst.trim()).filter(inst => inst);
      } else if (line.includes('**وقت التحضير:**')) {
        cookingTime = line.replace('**وقت التحضير:**', '').trim();
      } else if (line.includes('**عدد الأشخاص:**')) {
        const servingsText = line.replace('**عدد الأشخاص:**', '').trim();
        servings = parseInt(servingsText) || 4;
      }
    }

    if (!name) return null;

    return {
      name: name,
      nameArabic: name,
      description: `وصفة لذيذة ${name}`,
      descriptionArabic: `وصفة لذيذة ${name}`,
      ingredients: ingredients,
      ingredientsArabic: ingredients,
      instructions: instructions,
      instructionsArabic: instructions,
      videoLinks: {
        youtube: `طريقة عمل ${name}`,
        instagram: `${name} recipe`,
        facebook: `وصفة ${name}`,
        tiktok: `${name} طبخ`,
        blog: `${name} وصفة`
      },
      difficulty: 'medium' as const,
      cookingTime,
      servings
    };
  }

  private getFallbackRecipes(): Recipe[] {
    return [
      {
        name: "معكرونة بالطماطم",
        nameArabic: "معكرونة بالطماطم",
        description: "وصفة سهلة ولذيذة للمعكرونة بالطماطم",
        descriptionArabic: "وصفة سهلة ولذيذة للمعكرونة بالطماطم",
        ingredients: ["معكرونة", "طماطم", "بصل", "ثوم", "زيت زيتون"],
        ingredientsArabic: ["معكرونة", "طماطم", "بصل", "ثوم", "زيت زيتون"],
        instructions: ["اسلقي المعكرونة", "حضري الصوص", "اخلطي المعكرونة مع الصوص"],
        instructionsArabic: ["اسلقي المعكرونة", "حضري الصوص", "اخلطي المعكرونة مع الصوص"],
        videoLinks: {
          youtube: "طريقة عمل معكرونة بالطماطم",
          instagram: "pasta recipe",
          facebook: "وصفة معكرونة",
          tiktok: "معكرونة طبخ",
          blog: "معكرونة وصفة"
        },
        difficulty: 'easy' as const,
        cookingTime: "20 دقيقة",
        servings: 4
      }
    ];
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