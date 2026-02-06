import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  'https://iboteuxzowlthqfuqpwo.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlib3RldXh6b3dsdGhxZnVxcHdvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyMjE2MDQsImV4cCI6MjA4NTc5NzYwNH0.VebYfgzNahoylZXd8JDW08UzRNAmFp1o9yW1sC9JLbc'
);
