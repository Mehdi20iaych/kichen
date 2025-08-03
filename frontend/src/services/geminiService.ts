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
  calories: number;
  caloriesPercentage: number;
}

export class GeminiService {
  private model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  async getRecipeSuggestions(
    ingredients: string[], 
    preferences: any, 
    excludeRecipes: string[] = []
  ): Promise<Recipe[]> {
    const prompt = this.buildMoroccanPrompt(ingredients, preferences, excludeRecipes);
    
    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseMoroccanRecipes(text, preferences.dietType || 'maintain_weight');
    } catch (error) {
      console.error('Error generating recipes:', error);
      throw new Error('Failed to generate recipe suggestions');
    }
  }

  private buildMoroccanPrompt(ingredients: string[], preferences: any, excludeRecipes: string[] = []): string {
    const ingredientsList = ingredients.join(', ');
    
    // Determine dietary goal with the new diet type
    const dietType = preferences.dietType || 'maintain_weight';
    let dietaryGoal = '';
    switch (dietType) {
      case 'lose_weight':
        dietaryGoal = 'lose weight (low calories, healthy ingredients)';
        break;
      case 'gain_weight':
        dietaryGoal = 'gain weight (high calories, nutritious)';
        break;
      case 'maintain_weight':
      default:
        dietaryGoal = 'maintain weight (balanced calories)';
        break;
    }
    
    // Map preferences to the expected format
    const time = preferences.time || '30';
    const difficulty = this.mapDifficulty(preferences.difficulty || 'medium');
    const people = preferences.servings || 4;
    const cuisine = this.mapCuisine(preferences.cuisine || 'moroccan');
    const mealType = preferences.mealType || 'dinner';
    
    let prompt = `You are a smart Moroccan cooking assistant. A user needs help choosing what to cook.

They will give you:
- The ingredients they have
- The time they want to spend cooking
- The difficulty they prefer
- The number of people to serve
- The type of cuisine they want
- Their dietary goal: ${dietaryGoal}

Your job is to suggest **1 to 4 different meals** (depending on availability and variety possible with the ingredients) that:
1. Use their available ingredients (suggest easy alternatives if something important is missing).
2. Match the cooking time, difficulty, and number of people.
3. Fits the chosen cuisine type and meal type (${mealType}).
4. Matches the dietary goal:
   - If lose weight → keep calories low (400-600 calories per person), use healthy cooking methods
   - If gain weight → high-calorie but nutritious meals (700-1000 calories per person)
   - If maintain weight → balanced calorie count (500-800 calories per person)
5. Include the estimated total **calories per person** for each meal as a NUMBER ONLY.
6. Provide clear cooking instructions.
7. **IMPORTANT**: Use only Arabic numerals (1, 2, 3, 4...) and Arabic alphabet in your response. Do NOT use any other number formats.
8. **CALORIES MUST BE A CLEAR NUMBER** - write only the number, like: 650 or 420
9. **FLEXIBLE MEAL COUNT**: If ingredients are limited, suggest 1-2 meals. If ingredients are diverse, suggest 3-4 meals. Quality over quantity!

If the ingredients are not enough, say: "Ma kaynach l-mawadd li kafiin. Tqdar tzid: [list of missing ingredients]".

Respond in Moroccan Arabic (Darija), with this format for EACH meal:

=== Meal 1 ===
- Smiya dyal l-makla:
- L-mawadd li ghadi tkhdem bihom:
- L-wa9t li ghadi takhod:
- S3ouba:
- Cuisine:
- Calories:
- L-3dad dyal nass:
- Kifach tdiro (instructions):

=== Meal 2 ===
[Same format]

=== Meal 3 ===
[Same format if applicable]

User Input:
- L-mawadd: ${ingredientsList}
- L-wa9t: ${time} minutes
- S3ouba: ${difficulty}
- 3dad dyal nass: ${people}
- No3 dyal l-matbakh: ${cuisine}
- Diet goal: ${dietaryGoal}`;

    if (excludeRecipes.length > 0) {
      prompt += `\n\nMa tqtarachch had l-mawaakil li daro mn 9bal: ${excludeRecipes.join(', ')}`;
    }

    return prompt;
  }

  private mapDifficulty(difficulty: string): string {
    switch (difficulty) {
      case 'easy': return 'sahla';
      case 'medium': return 'mutawassita';
      case 'hard': return 'sa3ba';
      default: return 'mutawassita';
    }
  }

  private mapCuisine(cuisine: string): string {
    switch (cuisine) {
      case 'arabic': return 'maghribi';
      case 'moroccan': return 'maghribi';
      case 'levantine': return 'shami';
      case 'gulf': return 'khaliji';
      case 'egyptian': return 'masri';
      case 'international': return 'alamii';
      default: return 'maghribi';
    }
  }

  private calculateCaloriePercentage(calories: number, dietType: string = 'maintain_weight'): number {
    // Standard daily calorie needs based on diet type
    let dailyCalories = 2000; // Default
    
    switch (dietType) {
      case 'lose_weight':
        dailyCalories = 1500; // Lower calorie target for weight loss
        break;
      case 'gain_weight':
        dailyCalories = 2500; // Higher calorie target for weight gain
        break;
      case 'maintain_weight':
      default:
        dailyCalories = 2000; // Standard maintenance calories
        break;
    }
    
    return Math.round((calories / dailyCalories) * 100);
  }

  private parseMoroccanRecipes(text: string, dietType: string = 'maintain_weight'): Recipe[] {
    const recipes: Recipe[] = [];
    
    try {
      // Split by meal separators - now handles 1-4 meals
      const mealBlocks = text.split(/=== Meal \d+ ===/);
      
      // Skip the first empty block and process each meal
      for (let i = 1; i < mealBlocks.length && i <= 5; i++) { // Max 4 meals
        const mealBlock = mealBlocks[i].trim();
        if (mealBlock) {
          const recipe = this.parseMoroccanRecipeBlock(mealBlock, dietType);
          if (recipe) {
            recipes.push(recipe);
          }
        }
      }
      
      // If no meals found in the expected format, try parsing as single block
      if (recipes.length === 0) {
        const recipe = this.parseMoroccanRecipeBlock(text, dietType);
        if (recipe) {
          recipes.push(recipe);
        }
      }
    } catch (error) {
      console.error('Error parsing Moroccan recipes:', error);
    }

    // Return found recipes, or fallback if none found (but limit fallback to 2 recipes max)
    if (recipes.length > 0) {
      return recipes;
    } else {
      const fallbackRecipes = this.getMoroccanFallbackRecipes(dietType);
      return fallbackRecipes.slice(0, 2); // Limit fallback to 2 recipes
    }
  }

  private parseMoroccanRecipeBlock(text: string, dietType: string = 'maintain_weight'): Recipe | null {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line);
    
    let name = '';
    let ingredients: string[] = [];
    let instructions: string[] = [];
    let cookingTime = '30 دقيقة';
    let servings = 4;
    let calories = 500; // Default calories
    
    for (const line of lines) {
      if (line.includes('Smiya dyal l-makla:')) {
        name = line.replace('- Smiya dyal l-makla:', '').replace('Smiya dyal l-makla:', '').trim();
      } else if (line.includes('L-mawadd li ghadi tkhdem bihom:')) {
        const ingredientsText = line.replace('- L-mawadd li ghadi tkhdem bihom:', '').replace('L-mawadd li ghadi tkhdem bihom:', '').trim();
        if (ingredientsText) {
          ingredients = ingredientsText.split('،').map(ing => ing.trim()).filter(ing => ing);
        }
      } else if (line.includes('L-wa9t li ghadi takhod:')) {
        cookingTime = line.replace('- L-wa9t li ghadi takhod:', '').replace('L-wa9t li ghadi takhod:', '').trim();
      } else if (line.includes('L-3dad dyal nass:')) {
        const servingsText = line.replace('- L-3dad dyal nass:', '').replace('L-3dad dyal nass:', '').trim();
        servings = parseInt(servingsText) || 4;
      } else if (line.includes('Calories:')) {
        const caloriesText = line.replace('- Calories:', '').replace('Calories:', '').trim();
        // Extract number from calories text
        const caloriesMatch = caloriesText.match(/\d+/);
        if (caloriesMatch) {
          calories = parseInt(caloriesMatch[0]);
        }
      } else if (line.includes('Kifach tdiro')) {
        // Start collecting instructions from the next lines
        const instructionStart = lines.indexOf(line);
        for (let i = instructionStart + 1; i < lines.length; i++) {
          const instructionLine = lines[i].trim();
          if (instructionLine && !instructionLine.includes(':')) {
            instructions.push(instructionLine.replace(/^\d+\./, '').trim());
          }
        }
      }
    }

    if (!name) return null;

    // Calculate calorie percentage based on diet type
    const caloriesPercentage = this.calculateCaloriePercentage(calories, dietType);

    return {
      name: name,
      nameArabic: name,
      description: `وصفة مغربية: ${name}`,
      descriptionArabic: `وصفة مغربية: ${name}`,
      ingredients: ingredients.length > 0 ? ingredients : ['مكونات متنوعة'],
      ingredientsArabic: ingredients.length > 0 ? ingredients : ['مكونات متنوعة'],
      instructions: instructions.length > 0 ? instructions : ['اتبع الطريقة التقليدية المغربية'],
      instructionsArabic: instructions.length > 0 ? instructions : ['اتبع الطريقة التقليدية المغربية'],
      videoLinks: {
        youtube: `طريقة تحضير ${name} مغربي`,
        instagram: undefined,
        facebook: undefined,
        tiktok: undefined,
        blog: `وصفة ${name} مغربية`
      },
      difficulty: 'medium' as const,
      cookingTime,
      servings,
      calories,
      caloriesPercentage
    };
  }

  private getMoroccanFallbackRecipes(dietType: string = 'maintain_weight'): Recipe[] {
    const recipes = [
      {
        name: "طاجين مغربي بسيط",
        nameArabic: "طاجين مغربي بسيط",
        description: "طاجين مغربي تقليدي بالمكونات المتوفرة",
        descriptionArabic: "طاجين مغربي تقليدي بالمكونات المتوفرة",
        ingredients: ["لحم أو دجاج", "خضروات", "بهارات مغربية", "زيت زيتون"],
        ingredientsArabic: ["لحم أو دجاج", "خضروات", "بهارات مغربية", "زيت زيتون"],
        instructions: ["حضر المكونات", "اطبخ في الطاجين", "أضف البهارات", "اتركه ينضج"],
        instructionsArabic: ["حضر المكونات", "اطبخ في الطاجين", "أضف البهارات", "اتركه ينضج"],
        videoLinks: {
          youtube: "طريقة تحضير طاجين مغربي",
          instagram: undefined,
          facebook: undefined,
          tiktok: undefined,
          blog: "وصفة طاجين مغربي تقليدي"
        },
        difficulty: 'medium' as const,
        cookingTime: "45 دقيقة",
        servings: 4,
        calories: 650,
        caloriesPercentage: 0
      },
      {
        name: "كسكس مغربي",
        nameArabic: "كسكس مغربي",
        description: "كسكس مغربي بالخضروات واللحم",
        descriptionArabic: "كسكس مغربي بالخضروات واللحم",
        ingredients: ["كسكس", "خضروات مشكلة", "لحم", "حمص", "بهارات"],
        ingredientsArabic: ["كسكس", "خضروات مشكلة", "لحم", "حمص", "بهارات"],
        instructions: ["حضر الكسكس", "اسلقي الخضروات واللحم", "اخلطي المكونات", "قدمي ساخناً"],
        instructionsArabic: ["حضر الكسكس", "اسلقي الخضروات واللحم", "اخلطي المكونات", "قدمي ساخناً"],
        videoLinks: {
          youtube: "طريقة تحضير كسكس مغربي",
          instagram: undefined,
          facebook: undefined,
          tiktok: undefined,
          blog: "وصفة كسكس مغربي أصلي"
        },
        difficulty: 'medium' as const,
        cookingTime: "60 دقيقة",
        servings: 6,
        calories: 580,
        caloriesPercentage: 0
      },
      {
        name: "شوربة حريرة",
        nameArabic: "شوربة حريرة",
        description: "حريرة مغربية تقليدية",
        descriptionArabic: "حريرة مغربية تقليدية",
        ingredients: ["عدس", "حمص", "طماطم", "دقيق", "بقدونس", "كزبرة"],
        ingredientsArabic: ["عدس", "حمص", "طماطم", "دقيق", "بقدونس", "كزبرة"],
        instructions: ["انقعي العدس والحمص", "اطبخي المكونات", "أضيفي الدقيق", "زيني بالأعشاب"],
        instructionsArabic: ["انقعي العدس والحمص", "اطبخي المكونات", "أضيفي الدقيق", "زيني بالأعشاب"],
        videoLinks: {
          youtube: "طريقة عمل حريرة مغربية",
          instagram: undefined,
          facebook: undefined,
          tiktok: undefined,
          blog: "وصفة حريرة مغربية أصيلة"
        },
        difficulty: 'easy' as const,
        cookingTime: "30 دقيقة",
        servings: 4,
        calories: 320,
        caloriesPercentage: 0
      }
    ];

    // Calculate calorie percentages for all recipes
    return recipes.map(recipe => ({
      ...recipe,
      caloriesPercentage: this.calculateCaloriePercentage(recipe.calories, dietType)
    }));
  }

  // Keep the old method as backup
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
      servings,
      calories: 500, // Default calories
      caloriesPercentage: 25 // Default percentage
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
        servings: 2,
        calories: 180,
        caloriesPercentage: 9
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