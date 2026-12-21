export type ActionState = {
  ok: boolean;
  error?: string;
  message?: string;
  errors?: Record<string, string>;
} | null;

export type ActionFn = (prev: ActionState, formData: FormData) => Promise<ActionState>;
