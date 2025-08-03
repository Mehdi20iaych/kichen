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
    
    let prompt = `أريد منك أن تقترح وصفات طعام تستخدم فقط وحصرياً هذه المكونات المتوفرة لدي: ${ingredientsList}

⚠️ قواعد صارمة يجب اتباعها:
- يجب استخدام المكونات المتوفرة لدي فقط: ${ingredientsList}
- يمكن إضافة فقط المكونات الأساسية البسيطة جداً مثل: الملح، الفلفل الأسود، الزيت، الماء
- ممنوع تماماً اقتراح أي مكون آخر غير موجود في القائمة
- يجب أن تكون كل وصفة قابلة للتحضير بالمكونات المذكورة فقط
- إذا لم تكن المكونات كافية لعمل وصفة، اقترح طرق بسيطة لاستخدامها

المكونات المتوفرة فقط: ${ingredientsList}`;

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

⚠️ تذكير مهم: استخدم فقط المكونات المتوفرة: ${ingredientsList} + المكونات الأساسية البسيطة (ملح، فلفل، زيت، ماء)

يرجى تنسيق الإجابة بدقة كما يلي لكل وصفة:

**اسم الوصفة:** [اسم الوصفة باستخدام المكونات المتوفرة فقط]
**المكونات:** [فقط من القائمة المتوفرة: ${ingredientsList} + ملح/فلفل/زيت/ماء حسب الحاجة]
**طريقة التحضير:** 
1. [الخطوة الأولى بالتفصيل]
2. [الخطوة الثانية بالتفصيل]
3. [المتابعة...]
**وقت التحضير:** [الوقت الفعلي المطلوب]
**عدد الأشخاص:** [العدد المحدد]
**يوتيوب:** [مصطلحات بحث مناسبة لليوتيوب عن هذه الوصفة بالعربية - مطلوب دائماً]
**انستغرام:** [هاشتاغ أو حساب حقيقي أو "لا يوجد"]
**فيسبوك:** [صفحة طبخ حقيقية أو "لا يوجد"]
**تيك توك:** [حساب طبخ حقيقي أو "لا يوجد"]
**مدونة:** [مصطلحات بحث مناسبة للمدونات عن هذه الوصفة - مطلوب دائماً]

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
        if (youtube && youtube !== 'لا يوجد') {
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
      } else if (line.includes('**مدونة:**')) {
        const blog = line.replace('**مدونة:**', '').trim();
        if (blog && blog !== 'لا يوجد') {
          videoLinks.blog = blog;
        }
      }
    }

    if (!name) return null;

    // Ensure we always have YouTube and blog links
    if (!videoLinks.youtube) {
      videoLinks.youtube = `طريقة عمل ${name} بالمكونات البسيطة`;
    }
    if (!videoLinks.blog) {
      videoLinks.blog = `وصفة ${name} مدونة طبخ`;
    }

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
        name: "سلطة بسيطة",
        nameArabic: "سلطة بسيطة",
        description: "سلطة باستخدام المكونات المتوفرة لديك",
        descriptionArabic: "سلطة باستخدام المكونات المتوفرة لديك",
        ingredients: ["خضروات متوفرة", "ملح", "زيت"],
        ingredientsArabic: ["خضروات متوفرة", "ملح", "زيت"],
        instructions: ["قطع الخضروات", "أضف الملح والزيت", "اخلط جيداً"],
        instructionsArabic: ["قطع الخضروات", "أضف الملح والزيت", "اخلط جيداً"],
        videoLinks: {
          youtube: "طريقة عمل سلطة بسيطة",
          instagram: undefined,
          facebook: undefined,
          tiktok: undefined,
          blog: "وصفة سلطة بسيطة مدونة"
        },
        difficulty: 'easy' as const,
        cookingTime: "10 دقائق",
        servings: 2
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