import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://sqccfsqynvlxewsfanag.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNxY2Nmc3F5bnZseGV3c2ZhbmFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NzQ0MTMsImV4cCI6MjA3ODU1MDQxM30.kgqfOdGzkXvhAG7R0dr1fJYYu3ZAIWdMZQKKB5yzCAE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
