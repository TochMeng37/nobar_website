import toast from "react-hot-toast"

type ToastFn = typeof toast.success

const baseOptions = {
  className: "lexend-400 text-sm",
}

export const toastI18n = {
  loading: (message: string, id?: string) =>
    toast.loading(message, { id, ...baseOptions }),

  success: (message: string, id?: string) =>
    toast.success(message, { id, ...baseOptions }),

  error: (message: string, id?: string) =>
    toast.error(message, { id, ...baseOptions }),
}
