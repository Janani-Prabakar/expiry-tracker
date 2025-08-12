export interface Recipe {
  id: string
  name: string
  description: string
  ingredients: string[]
  instructions: string[]
  cookingTime: number // in minutes
  difficulty: 'Easy' | 'Medium' | 'Hard'
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Dessert'
  image?: string
  matchedIngredients: string[]
  matchScore: number // percentage of ingredients user has
}

export interface RecipeFilter {
  category?: string
  difficulty?: string
  maxCookingTime?: number
  minMatchScore?: number
}

export class RecipeService {
  private static recipeDatabase: Omit<Recipe, 'matchedIngredients' | 'matchScore'>[] = [
    {
      id: '1',
      name: 'Quick Pasta Salad',
      description: 'A refreshing pasta salad perfect for using up vegetables',
      ingredients: ['pasta', 'tomato', 'cucumber', 'lettuce', 'olive oil', 'vinegar'],
      instructions: [
        'Cook pasta according to package directions',
        'Chop tomatoes, cucumber, and lettuce',
        'Mix cooked pasta with vegetables',
        'Dress with olive oil and vinegar',
        'Season with salt and pepper to taste'
      ],
      cookingTime: 20,
      difficulty: 'Easy',
      category: 'Lunch'
    },
    {
      id: '2',
      name: 'Vegetable Stir Fry',
      description: 'Quick and healthy way to use expiring vegetables',
      ingredients: ['carrot', 'broccoli', 'bell pepper', 'onion', 'garlic', 'soy sauce', 'rice'],
      instructions: [
        'Heat oil in a large pan or wok',
        'Add garlic and onion, stir for 1 minute',
        'Add harder vegetables like carrots first',
        'Add softer vegetables like bell peppers',
        'Season with soy sauce',
        'Serve over cooked rice'
      ],
      cookingTime: 15,
      difficulty: 'Easy',
      category: 'Dinner'
    },
    {
      id: '3',
      name: 'Banana Smoothie',
      description: 'Perfect for overripe bananas',
      ingredients: ['banana', 'milk', 'yogurt', 'honey'],
      instructions: [
        'Peel and slice bananas',
        'Add all ingredients to blender',
        'Blend until smooth',
        'Serve immediately'
      ],
      cookingTime: 5,
      difficulty: 'Easy',
      category: 'Breakfast'
    },
    {
      id: '4',
      name: 'Bread Pudding',
      description: 'Transform stale bread into a delicious dessert',
      ingredients: ['bread', 'milk', 'eggs', 'sugar', 'vanilla', 'butter'],
      instructions: [
        'Preheat oven to 350°F',
        'Cut bread into cubes',
        'Whisk milk, eggs, sugar, and vanilla',
        'Pour mixture over bread',
        'Let soak for 10 minutes',
        'Bake for 30-35 minutes until golden'
      ],
      cookingTime: 45,
      difficulty: 'Medium',
      category: 'Dessert'
    },
    {
      id: '5',
      name: 'Vegetable Soup',
      description: 'Use any vegetables that need to be consumed soon',
      ingredients: ['potato', 'carrot', 'onion', 'celery', 'vegetable broth', 'tomato'],
      instructions: [
        'Chop all vegetables into small pieces',
        'Sauté onion and celery until soft',
        'Add remaining vegetables and broth',
        'Simmer for 25-30 minutes',
        'Season with salt, pepper, and herbs'
      ],
      cookingTime: 40,
      difficulty: 'Easy',
      category: 'Lunch'
    },
    {
      id: '6',
      name: 'Fried Rice',
      description: 'Great way to use leftover rice and vegetables',
      ingredients: ['rice', 'eggs', 'carrot', 'peas', 'onion', 'soy sauce', 'garlic'],
      instructions: [
        'Heat oil in large pan',
        'Scramble eggs and set aside',
        'Stir fry vegetables until tender',
        'Add rice and break up clumps',
        'Add eggs back and season with soy sauce'
      ],
      cookingTime: 20,
      difficulty: 'Medium',
      category: 'Dinner'
    },
    {
      id: '7',
      name: 'Apple Crisp',
      description: 'Perfect for apples that are getting soft',
      ingredients: ['apple', 'oats', 'flour', 'butter', 'brown sugar', 'cinnamon'],
      instructions: [
        'Preheat oven to 375°F',
        'Slice apples and arrange in baking dish',
        'Mix oats, flour, butter, sugar, and cinnamon',
        'Sprinkle mixture over apples',
        'Bake for 35-40 minutes until golden'
      ],
      cookingTime: 50,
      difficulty: 'Easy',
      category: 'Dessert'
    },
    {
      id: '8',
      name: 'Cheese Omelette',
      description: 'Quick breakfast using eggs and cheese',
      ingredients: ['eggs', 'cheese', 'butter', 'milk'],
      instructions: [
        'Beat eggs with a splash of milk',
        'Heat butter in non-stick pan',
        'Pour in eggs and let set on bottom',
        'Add cheese to one half',
        'Fold omelette in half and serve'
      ],
      cookingTime: 10,
      difficulty: 'Medium',
      category: 'Breakfast'
    }
  ]

  static findRecipes(userIngredients: string[], filters?: RecipeFilter): Recipe[] {
    const normalizedUserIngredients = userIngredients.map(ing => 
      ing.toLowerCase().trim()
    )

    const recipesWithScores = this.recipeDatabase.map(recipe => {
      const matchedIngredients: string[] = []
      const normalizedRecipeIngredients = recipe.ingredients.map(ing => ing.toLowerCase())
      
      // Find matching ingredients
      normalizedUserIngredients.forEach(userIng => {
        normalizedRecipeIngredients.forEach(recipeIng => {
          if (recipeIng.includes(userIng) || userIng.includes(recipeIng)) {
            if (!matchedIngredients.includes(userIng)) {
              matchedIngredients.push(userIng)
            }
          }
        })
      })

      const matchScore = Math.round((matchedIngredients.length / recipe.ingredients.length) * 100)

      return {
        ...recipe,
        matchedIngredients,
        matchScore
      }
    })

    // Filter recipes
    let filteredRecipes = recipesWithScores.filter(recipe => {
      if (filters?.category && recipe.category !== filters.category) return false
      if (filters?.difficulty && recipe.difficulty !== filters.difficulty) return false
      if (filters?.maxCookingTime && recipe.cookingTime > filters.maxCookingTime) return false
      if (filters?.minMatchScore && recipe.matchScore < filters.minMatchScore) return false
      return recipe.matchScore > 0 // Only show recipes with at least one matching ingredient
    })

    // Sort by match score (highest first)
    filteredRecipes.sort((a, b) => b.matchScore - a.matchScore)

    return filteredRecipes
  }

  static getRecipesByExpiringProducts(products: any[]): Recipe[] {
    const today = new Date()
    const threeDaysFromNow = new Date(today.getTime() + (3 * 24 * 60 * 60 * 1000))

    // Get products expiring in the next 3 days
    const expiringProducts = products.filter(product => {
      if (!product.expiryDate) return false
      const expiryDate = new Date(product.expiryDate)
      return expiryDate <= threeDaysFromNow
    })

    if (expiringProducts.length === 0) {
      // If no expiring products, suggest recipes with all available products
      const allProductNames = products.map(p => p.name)
      return this.findRecipes(allProductNames, { minMatchScore: 20 })
    }

    const expiringIngredients = expiringProducts.map(p => p.name)
    return this.findRecipes(expiringIngredients, { minMatchScore: 25 })
  }

  static getRandomRecipes(count: number = 3): Recipe[] {
    const allRecipes = this.recipeDatabase.map(recipe => ({
      ...recipe,
      matchedIngredients: [],
      matchScore: 0
    }))

    // Shuffle and return random recipes
    const shuffled = allRecipes.sort(() => 0.5 - Math.random())
    return shuffled.slice(0, count)
  }

  static getRecipeById(id: string): Recipe | undefined {
    const recipe = this.recipeDatabase.find(r => r.id === id)
    if (!recipe) return undefined

    return {
      ...recipe,
      matchedIngredients: [],
      matchScore: 0
    }
  }

  static getCategoryOptions(): string[] {
    return ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert']
  }

  static getDifficultyOptions(): string[] {
    return ['Easy', 'Medium', 'Hard']
  }
}
