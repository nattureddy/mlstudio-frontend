
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tvfuxrpjxbbhiomhbvys.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2ZnV4cnBqeGJiaGlvbWhidnlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1MjQ2NDcsImV4cCI6MjA3MTEwMDY0N30.4BCojb6sfp-B1pjey0DWsZ2mM4-0yPWwaQFGZ4ybSuU';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    detectSessionInUrl: true,
  }
});
