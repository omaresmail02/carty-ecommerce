import { getCart, updateCart } from "@/lib/api/cart.api";
import {
  createAsyncThunk,
  createSlice,
  createSelector,
} from "@reduxjs/toolkit";

export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const data = await getCart(token);
      return data?.cart || {};
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed fetching cart");
    }
  },
);

export const uploadCart = createAsyncThunk(
  "cart/uploadCart",
  async ({ getToken }, { getState, rejectWithValue }) => {
    try {
      const { cartItems } = getState().cart;
      const token = await getToken();
      const data = await updateCart(token, cartItems);
      return data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Failed uploading cart");
    }
  },
);

const initialState = {
  cartItems: {},
  loading: false,
  uploading: false,
  error: null,
  isDirty: false,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { productId } = action.payload;
      state.cartItems[productId] = (state.cartItems[productId] || 0) + 1;
      state.isDirty = true;
    },

    removeFromCart: (state, action) => {
      const { productId } = action.payload;
      if (state.cartItems[productId]) {
        state.cartItems[productId] -= 1;
        if (state.cartItems[productId] <= 0) {
          delete state.cartItems[productId];
        }
        state.isDirty = true;
      }
    },

    deleteItemFromCart: (state, action) => {
      const { productId } = action.payload;
      if (state.cartItems[productId]) {
        delete state.cartItems[productId];
        state.isDirty = true;
      }
    },

    clearCart: (state) => {
      state.cartItems = {};
      state.isDirty = true;
    },

    moveMultipleToCart: (state, action) => {
      const productsToAdd = action.payload;
      productsToAdd.forEach((product) => {
        const productId = product.id;
        state.cartItems[productId] = (state.cartItems[productId] || 0) + 1;
      });

      state.isDirty = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cartItems = action.payload || {};
        state.isDirty = false;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(uploadCart.pending, (state) => {
        state.uploading = true;
      })
      .addCase(uploadCart.fulfilled, (state) => {
        state.uploading = false;
        state.isDirty = false;
      })
      .addCase(uploadCart.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload;
      });
  },
});

export const selectCartItems = (state) => state.cart.cartItems;
const selectAllProducts = (state) => state.product.list;

export const selectUniqueItemsCount = createSelector(
  [selectCartItems],
  (cartItems) => Object.keys(cartItems).length,
);

export const selectCartTotalQuantity = createSelector(
  [selectCartItems],
  (cartItems) => Object.values(cartItems).reduce((sum, qty) => sum + qty, 0),
);

export const selectCartDetails = createSelector(
  [selectCartItems, selectAllProducts],
  (cartItems, products) => {
    let totalPrice = 0;
    const productMap = products.reduce((acc, p) => {
      acc[p.id] = p;
      return acc;
    }, {});

    const cartArray = Object.entries(cartItems)
      .map(([id, quantity]) => {
        const product = productMap[id];
        if (product) {
          const itemTotal = product.price * quantity;
          totalPrice += itemTotal;
          return { ...product, quantity, itemTotal };
        }
        return null;
      })
      .filter(Boolean);

    return { cartArray, totalPrice };
  },
);

export const {
  addToCart,
  removeFromCart,
  deleteItemFromCart,
  clearCart,
  moveMultipleToCart,
} = cartSlice.actions;

export default cartSlice.reducer;
