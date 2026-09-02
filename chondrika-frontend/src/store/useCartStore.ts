import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { IProduct, CartItem } from "@/types/product";
import { toast } from "sonner";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  _hasHydrated: boolean;

  // Actions
  addItem: (product: IProduct, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  setHasHydrated: (state: boolean) => void;

  // Computed getters
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      _hasHydrated: false,

      addItem: (product: IProduct, quantity = 1) => {
        const currentItems = get().items;
        const existingIndex = currentItems.findIndex(
          (item) => item.product._id === product._id
        );

        let updatedItems: CartItem[];

        if (existingIndex > -1) {
          updatedItems = [...currentItems];
          const newQty = updatedItems[existingIndex].quantity + quantity;
          const maxStock = product.stock > 0 ? product.stock : 99;
          updatedItems[existingIndex].quantity = Math.min(newQty, maxStock);
        } else {
          updatedItems = [...currentItems, { product, quantity }];
        }

        set({ items: updatedItems });
        toast.success(`"${product.name}" কার্টে যোগ করা হয়েছে`, {
          description: "আপনার শপিং কার্ট আপডেট হয়েছে।",
        });
      },

      removeItem: (productId: string) => {
        const itemToRemove = get().items.find(
          (item) => item.product._id === productId
        );
        const updatedItems = get().items.filter(
          (item) => item.product._id !== productId
        );
        set({ items: updatedItems });

        if (itemToRemove) {
          toast.info(`"${itemToRemove.product.name}" কার্ট থেকে সরানো হয়েছে`);
        }
      },

      updateQuantity: (productId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }

        const updatedItems = get().items.map((item) => {
          if (item.product._id === productId) {
            const maxStock =
              item.product.stock > 0 ? item.product.stock : 99;
            return { ...item, quantity: Math.min(quantity, maxStock) };
          }
          return item;
        });

        set({ items: updatedItems });
      },

      clearCart: () => {
        set({ items: [] });
        toast.info("কার্ট খালি করা হয়েছে");
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),

      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((total, item) => {
          const effectivePrice =
            item.product.discountPrice &&
            item.product.discountPrice > 0 &&
            item.product.discountPrice < item.product.price
              ? item.product.discountPrice
              : item.product.price;
          return total + effectivePrice * item.quantity;
        }, 0);
      },
    }),
    {
      name: "chondrika_cart",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({ items: state.items }), // Only persist items, not UI state like isOpen
    }
  )
);
