import { createContext, useContext, useMemo, useReducer } from 'react'
import { createId } from '../utils/id'

const STORAGE_KEY = 'supermarket-mgmt-data'

const DEFAULT_CATEGORIES = {
  product: ['Groceries', 'Beverages', 'Dairy', 'Snacks', 'Household', 'Personal Care', 'Frozen', 'Other'],
  expense: ['Rent', 'Utilities', 'Salaries', 'Supplies', 'Maintenance', 'Marketing', 'Other'],
}

const initialState = {
  products: [],
  sales: [],
  expenses: [],
  categories: DEFAULT_CATEGORIES,
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw)
    return {
      ...initialState,
      ...parsed,
      categories: {
        ...DEFAULT_CATEGORIES,
        ...parsed.categories,
      },
    }
  } catch {
    return initialState
  }
}

function persistState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function reducer(state, action) {
  let nextState = state

  switch (action.type) {
    case 'ADD_PRODUCT':
      nextState = {
        ...state,
        products: [...state.products, { ...action.payload, updatedAt: new Date().toISOString() }],
      }
      break
    case 'UPDATE_PRODUCT':
      nextState = {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.id
            ? { ...action.payload, updatedAt: new Date().toISOString() }
            : p,
        ),
      }
      break
    case 'DELETE_PRODUCT':
      nextState = {
        ...state,
        products: state.products.filter((p) => p.id !== action.payload),
      }
      break
    case 'ADJUST_STOCK':
      nextState = {
        ...state,
        products: state.products.map((p) =>
          p.id === action.payload.id
            ? {
                ...p,
                stock: Math.max(0, p.stock + action.payload.delta),
                updatedAt: new Date().toISOString(),
              }
            : p,
        ),
      }
      break
    case 'ADD_SALE':
      nextState = {
        ...state,
        sales: [action.payload, ...state.sales],
        products: state.products.map((p) => {
          const sold = action.payload.items.find((item) => item.productId === p.id)
          if (!sold) return p
          return {
            ...p,
            stock: Math.max(0, p.stock - sold.quantity),
            updatedAt: new Date().toISOString(),
          }
        }),
      }
      break
    case 'DELETE_SALE': {
      const sale = state.sales.find((s) => s.id === action.payload)
      if (!sale) return state
      nextState = {
        ...state,
        sales: state.sales.filter((s) => s.id !== action.payload),
        products: state.products.map((p) => {
          const sold = sale.items.find((item) => item.productId === p.id)
          if (!sold) return p
          return {
            ...p,
            stock: p.stock + sold.quantity,
            updatedAt: new Date().toISOString(),
          }
        }),
      }
      break
    }
    case 'ADD_EXPENSE':
      nextState = {
        ...state,
        expenses: [action.payload, ...state.expenses],
      }
      break
    case 'UPDATE_EXPENSE':
      nextState = {
        ...state,
        expenses: state.expenses.map((e) =>
          e.id === action.payload.id ? action.payload : e,
        ),
      }
      break
    case 'DELETE_EXPENSE':
      nextState = {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.payload),
      }
      break
    case 'RESET_DATA':
      nextState = initialState
      break
    default:
      return state
  }

  persistState(nextState)
  return nextState
}

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadState)

  const actions = useMemo(
    () => ({
      addProduct: (product) =>
        dispatch({
          type: 'ADD_PRODUCT',
          payload: {
            id: createId('prod'),
            createdAt: new Date().toISOString(),
            ...product,
          },
        }),
      updateProduct: (product) => dispatch({ type: 'UPDATE_PRODUCT', payload: product }),
      deleteProduct: (id) => dispatch({ type: 'DELETE_PRODUCT', payload: id }),
      adjustStock: (id, delta) => dispatch({ type: 'ADJUST_STOCK', payload: { id, delta } }),
      addSale: (sale) =>
        dispatch({
          type: 'ADD_SALE',
          payload: {
            id: createId('sale'),
            createdAt: new Date().toISOString(),
            ...sale,
          },
        }),
      deleteSale: (id) => dispatch({ type: 'DELETE_SALE', payload: id }),
      addExpense: (expense) =>
        dispatch({
          type: 'ADD_EXPENSE',
          payload: {
            id: createId('exp'),
            createdAt: new Date().toISOString(),
            ...expense,
          },
        }),
      updateExpense: (expense) => dispatch({ type: 'UPDATE_EXPENSE', payload: expense }),
      deleteExpense: (id) => dispatch({ type: 'DELETE_EXPENSE', payload: id }),
      resetData: () => dispatch({ type: 'RESET_DATA' }),
    }),
    [],
  )

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within StoreProvider')
  }
  return context
}
