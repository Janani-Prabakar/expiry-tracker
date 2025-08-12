'use client'

import { useState, useEffect } from 'react'
import { RecipeService, Recipe, RecipeFilter } from '../utils/recipeService'

interface RecipeSuggestionsProps {
  products: any[]
}

export default function RecipeSuggestions({ products }: RecipeSuggestionsProps) {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const [filters, setFilters] = useState<RecipeFilter>({})
  const [viewMode, setViewMode] = useState<'expiring' | 'all' | 'random'>('expiring')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadRecipes()
  }, [products, viewMode, filters])

  const loadRecipes = () => {
    setLoading(true)
    let newRecipes: Recipe[] = []

    switch (viewMode) {
      case 'expiring':
        newRecipes = RecipeService.getRecipesByExpiringProducts(products)
        break
      case 'all':
        const allIngredients = products.map(p => p.name)
        newRecipes = RecipeService.findRecipes(allIngredients, filters)
        break
      case 'random':
        newRecipes = RecipeService.getRandomRecipes(6)
        break
    }

    setRecipes(newRecipes)
    setLoading(false)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800'
      case 'Medium': return 'bg-yellow-100 text-yellow-800'
      case 'Hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Breakfast': return '🥞'
      case 'Lunch': return '🥗'
      case 'Dinner': return '🍽️'
      case 'Snack': return '🍿'
      case 'Dessert': return '🍰'
      default: return '🍳'
    }
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            <span className="mr-2">👨‍🍳</span>
            Recipe Suggestions
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('expiring')}
              className={`px-3 py-1 text-sm rounded-md ${viewMode === 'expiring' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-700'}`}
            >
              Use Expiring
            </button>
            <button
              onClick={() => setViewMode('all')}
              className={`px-3 py-1 text-sm rounded-md ${viewMode === 'all' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}
            >
              All Ingredients
            </button>
            <button
              onClick={() => setViewMode('random')}
              className={`px-3 py-1 text-sm rounded-md ${viewMode === 'random' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-700'}`}
            >
              Discover
            </button>
          </div>
        </div>

        {/* Filters */}
        {viewMode === 'all' && (
          <div className="mt-4 flex flex-wrap gap-3 relative">
            <div className="relative">
              <select
                value={filters.category || ''}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value || undefined }))}
                className="text-sm border border-gray-300 rounded px-3 py-2 min-h-[40px] min-w-[140px] bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 appearance-none cursor-pointer relative z-10"
              >
                <option value="">All Categories</option>
                {RecipeService.getCategoryOptions().map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            <div className="relative">
              <select
                value={filters.difficulty || ''}
                onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value || undefined }))}
                className="text-sm border border-gray-300 rounded px-3 py-2 min-h-[40px] min-w-[130px] bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 appearance-none cursor-pointer relative z-10"
              >
                <option value="">All Difficulties</option>
                {RecipeService.getDifficultyOptions().map(diff => (
                  <option key={diff} value={diff}>{diff}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            <input
              type="number"
              placeholder="Max cooking time (min)"
              value={filters.maxCookingTime || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, maxCookingTime: e.target.value ? parseInt(e.target.value) : undefined }))}
              className="text-sm border border-gray-300 rounded px-3 py-2 min-h-[40px] w-48 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 placeholder-gray-500"
            />
          </div>
        )}
      </div>

      <div className="p-6">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
            <p className="mt-2 text-gray-600">Finding recipes...</p>
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-8">
            <span className="text-4xl">🔍</span>
            <p className="mt-2 text-gray-600">
              {viewMode === 'expiring' 
                ? 'No recipes found for expiring products. Try "All Ingredients" mode!'
                : 'No recipes match your criteria. Try adjusting your filters.'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recipes.map((recipe) => (
              <div 
                key={recipe.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedRecipe(recipe)}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-gray-900 flex items-center">
                    <span className="mr-2">{getCategoryIcon(recipe.category)}</span>
                    {recipe.name}
                  </h3>
                  {recipe.matchScore > 0 && (
                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                      {recipe.matchScore}% match
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-3">{recipe.description}</p>
                
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 rounded-full ${getDifficultyColor(recipe.difficulty)}`}>
                      {recipe.difficulty}
                    </span>
                    <span className="text-gray-500">
                      ⏱️ {recipe.cookingTime}min
                    </span>
                  </div>
                  <span className="text-gray-500">{recipe.category}</span>
                </div>

                {recipe.matchedIngredients.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-green-600 font-medium">You have:</p>
                    <p className="text-xs text-green-600">
                      {recipe.matchedIngredients.slice(0, 3).join(', ')}
                      {recipe.matchedIngredients.length > 3 && ` +${recipe.matchedIngredients.length - 3} more`}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-2">{getCategoryIcon(selectedRecipe.category)}</span>
                  <h3 className="text-xl font-medium text-gray-900">{selectedRecipe.name}</h3>
                </div>
                <button
                  onClick={() => setSelectedRecipe(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-gray-600">{selectedRecipe.description}</p>

                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm ${getDifficultyColor(selectedRecipe.difficulty)}`}>
                    {selectedRecipe.difficulty}
                  </span>
                  <span className="text-gray-600">⏱️ {selectedRecipe.cookingTime} minutes</span>
                  <span className="text-gray-600">{selectedRecipe.category}</span>
                </div>

                {selectedRecipe.matchedIngredients.length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-md p-3">
                    <p className="text-sm font-medium text-green-800 mb-1">You have these ingredients:</p>
                    <p className="text-sm text-green-700">{selectedRecipe.matchedIngredients.join(', ')}</p>
                  </div>
                )}

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Ingredients:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    {selectedRecipe.ingredients.map((ingredient, index) => (
                      <li 
                        key={index}
                        className={`text-sm ${
                          selectedRecipe.matchedIngredients.some(matched => 
                            ingredient.toLowerCase().includes(matched.toLowerCase())
                          ) ? 'text-green-700 font-medium' : 'text-gray-600'
                        }`}
                      >
                        {ingredient}
                        {selectedRecipe.matchedIngredients.some(matched => 
                          ingredient.toLowerCase().includes(matched.toLowerCase())
                        ) && ' ✓'}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Instructions:</h4>
                  <ol className="list-decimal list-inside space-y-2">
                    {selectedRecipe.instructions.map((step, index) => (
                      <li key={index} className="text-sm text-gray-600">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setSelectedRecipe(null)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
