import { createBrowserClient } from "@supabase/ssr"
import { env } from "../../app/env"
export const supabase = createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
