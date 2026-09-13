import Swal, { SweetAlertIcon, SweetAlertOptions } from "sweetalert2";

// Brand theme constants
const BRAND_PURPLE = "#2A0D5C";
const BRAND_BG = "#FFFFFF";

/**
 * Base customized Swal instance with Chondrika Brand Styling
 */
const ChondrikaSwal = Swal.mixin({
  background: BRAND_BG,
  color: BRAND_PURPLE,
  confirmButtonColor: BRAND_PURPLE,
  cancelButtonColor: "#888888",
  customClass: {
    popup: "rounded-3xl border border-[#E8E0D0] shadow-2xl font-sans",
    title: "font-sans font-bold text-lg sm:text-xl text-[#2A0D5C]",
    htmlContainer: "font-sans text-xs sm:text-sm text-[#2A0D5C]/80 leading-relaxed",
    actions: "gap-3",
    confirmButton:
      "rounded-xl px-5 py-2.5 font-sans font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-95 cursor-pointer bg-[#2A0D5C] text-white hover:bg-[#3D1A7A]",
    cancelButton:
      "rounded-xl px-5 py-2.5 font-sans font-semibold text-xs sm:text-sm border border-gray-300 transition-all active:scale-95 cursor-pointer bg-gray-100 text-gray-700 hover:bg-gray-200",
  },
  buttonsStyling: false,
});

/**
 * Fast top-end auto-closing toast notification
 */
const ToastMixin = Swal.mixin({
  toast: true,
  position: "top-end",
  showCloseButton: true,
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: BRAND_BG,
  color: BRAND_PURPLE,
  customClass: {
    popup: "rounded-2xl border border-[#E8E0D0] shadow-lg font-sans text-xs sm:text-sm py-2 px-3.5",
    title: "font-sans font-semibold text-xs sm:text-sm text-[#2A0D5C]",
    htmlContainer: "font-sans text-[11px] sm:text-xs text-muted-foreground",
  },
  didOpen: (toastEl) => {
    toastEl.onmouseenter = Swal.stopTimer;
    toastEl.onmouseleave = Swal.resumeTimer;
  },
});

export const toast = {
  success: (title: string, options?: { description?: string } | string) => {
    const text = typeof options === "string" ? options : options?.description;
    return ToastMixin.fire({
      icon: "success",
      title,
      text,
    });
  },
  error: (title: string, options?: { description?: string } | string) => {
    const text = typeof options === "string" ? options : options?.description;
    return ToastMixin.fire({
      icon: "error",
      title,
      text,
    });
  },
  warning: (title: string, options?: { description?: string } | string) => {
    const text = typeof options === "string" ? options : options?.description;
    return ToastMixin.fire({
      icon: "warning",
      title,
      text,
    });
  },
  info: (title: string, options?: { description?: string } | string) => {
    const text = typeof options === "string" ? options : options?.description;
    return ToastMixin.fire({
      icon: "info",
      title,
      text,
    });
  },
};

export const showAlert = {
  /**
   * Display standard modal alert
   */
  fire: (options: SweetAlertOptions) => {
    return ChondrikaSwal.fire(options);
  },

  /**
   * Display success modal
   */
  success: (title: string, text?: string, confirmButtonText: string = "ঠিক আছে") => {
    return ChondrikaSwal.fire({
      icon: "success",
      title,
      text,
      confirmButtonText,
    });
  },

  /**
   * Display error modal
   */
  error: (title: string, text?: string, confirmButtonText: string = "ঠিক আছে") => {
    return ChondrikaSwal.fire({
      icon: "error",
      title,
      text,
      confirmButtonText,
    });
  },

  /**
   * Display warning modal
   */
  warning: (title: string, text?: string, confirmButtonText: string = "ঠিক আছে") => {
    return ChondrikaSwal.fire({
      icon: "warning",
      title,
      text,
      confirmButtonText,
    });
  },

  /**
   * Display info modal
   */
  info: (title: string, text?: string, confirmButtonText: string = "ঠিক আছে") => {
    return ChondrikaSwal.fire({
      icon: "info",
      title,
      text,
      confirmButtonText,
    });
  },

  /**
   * Display confirmation dialog (e.g., delete/clear)
   */
  confirm: async (
    title: string,
    text: string,
    confirmButtonText: string = "হ্যাঁ, নিশ্চিত",
    cancelButtonText: string = "বাতিল",
    icon: SweetAlertIcon = "warning"
  ) => {
    const result = await ChondrikaSwal.fire({
      title,
      text,
      icon,
      showCancelButton: true,
      confirmButtonText,
      cancelButtonText,
      reverseButtons: true,
    });
    return result.isConfirmed;
  },

  /**
   * Quick auto-dismissing toast notification
   */
  toast,
};

export default showAlert;
