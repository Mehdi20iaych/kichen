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
    
    let prompt = `أريد منك أن تقترح عليّ 3-4 وصفات طعام دقيقة ومفصلة باللغة العربية باستخدام هذه المكونات المتوفرة: ${ingredientsList}.

المتطلبات المهمة:
- استخدم فقط المكونات المتوفرة لدي أو المكونات الأساسية جداً (ملح، فلفل، زيت)
- اكتب الوصفات باللغة العربية بتفصيل دقيق
- اعط خطوات واضحة ومرقمة للطبخ
- احسب الكميات بدقة حسب عدد الأشخاص
- لا تقترح روابط فيديو إلا إذا كنت متأكد من وجود فيديوهات فعلية لهذه الوصفة المحددة
- إذا لم تجد فيديو حقيقي، اكتب "لا يوجد" بدلاً من رابط وهمي`;

    if (excludeRecipes.length > 0) {
      prompt += `\n- تجنب تماماً اقتراح هذه الوصفات التي تم تحضيرها مؤخراً: ${excludeRecipes.join(', ')}`;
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

يرجى تنسيق الإجابة بدقة كما يلي لكل وصفة:

**اسم الوصفة:** [اسم الوصفة الدقيق]
**المكونات:** [قائمة مفصلة بالكميات الدقيقة - مثال: 2 كوب أرز، 3 حبات طماطم متوسطة]
**طريقة التحضير:** 
1. [الخطوة الأولى بالتفصيل]
2. [الخطوة الثانية بالتفصيل]
3. [المتابعة...]
**وقت التحضير:** [الوقت الفعلي المطلوب]
**عدد الأشخاص:** [العدد المحدد]
**يوتيوب:** [رابط حقيقي لفيديو موجود أو "لا يوجد"]
**انستغرام:** [اسم حساب أو هاشتاغ حقيقي أو "لا يوجد"]
**فيسبوك:** [صفحة طبخ حقيقية أو "لا يوجد"]
**تيك توك:** [حساب طبخ حقيقي أو "لا يوجد"]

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
    let videoLinks = {
      youtube: undefined,
      instagram: undefined,
      facebook: undefined,
      tiktok: undefined,
      blog: undefined
    };
    
    let currentInstructions = false;
    
    for (const line of lines) {
      if (line.includes('**اسم الوصفة:**')) {
        name = line.replace('**اسم الوصفة:**', '').trim();
      } else if (line.includes('**المكونات:**')) {
        const ingredientsText = line.replace('**المكونات:**', '').trim();
        if (ingredientsText) {
          ingredients = ingredientsText.split('،').map(ing => ing.trim()).filter(ing => ing);
        }
      } else if (line.includes('**طريقة التحضير:**')) {
        currentInstructions = true;
      } else if (currentInstructions && line.match(/^\d+\./)) {
        // This is a numbered instruction
        instructions.push(line.replace(/^\d+\./, '').trim());
      } else if (line.includes('**وقت التحضير:**')) {
        cookingTime = line.replace('**وقت التحضير:**', '').trim();
        currentInstructions = false;
      } else if (line.includes('**عدد الأشخاص:**')) {
        const servingsText = line.replace('**عدد الأشخاص:**', '').trim();
        servings = parseInt(servingsText) || 4;
      } else if (line.includes('**يوتيوب:**')) {
        const youtube = line.replace('**يوتيوب:**', '').trim();
        if (youtube && youtube !== 'لا يوجد' && !youtube.includes('search terms')) {
          videoLinks.youtube = youtube;
        }
      } else if (line.includes('**انستغرام:**')) {
        const instagram = line.replace('**انستغرام:**', '').trim();
        if (instagram && instagram !== 'لا يوجد' && !instagram.includes('search terms')) {
          videoLinks.instagram = instagram;
        }
      } else if (line.includes('**فيسبوك:**')) {
        const facebook = line.replace('**فيسبوك:**', '').trim();
        if (facebook && facebook !== 'لا يوجد' && !facebook.includes('search terms')) {
          videoLinks.facebook = facebook;
        }
      } else if (line.includes('**تيك توك:**')) {
        const tiktok = line.replace('**تيك توك:**', '').trim();
        if (tiktok && tiktok !== 'لا يوجد' && !tiktok.includes('search terms')) {
          videoLinks.tiktok = tiktok;
        }
      }
    }

    if (!name) return null;

    return {
      name: name,
      nameArabic: name,
      description: `وصفة ${name} بالمكونات المتوفرة لديك`,
      descriptionArabic: `وصفة ${name} بالمكونات المتوفرة لديك`,
      ingredients: ingredients.length > 0 ? ingredients : ['مكونات متنوعة'],
      ingredientsArabic: ingredients.length > 0 ? ingredients : ['مكونات متنوعة'],
      instructions: instructions.length > 0 ? instructions : ['اتبع الخطوات التقليدية للطبخ'],
      instructionsArabic: instructions.length > 0 ? instructions : ['اتبع الخطوات التقليدية للطبخ'],
      videoLinks,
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