import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vhrvsgvpdwaalaydtipu.supabase.co';
const supabaseKey = 'sb_publishable_QHZEbgNWiS1RSwKMKiiMug_i0q5uv87';

export const supabase = createClient(supabaseUrl, supabaseKey);
export const PDF_BUCKET = 'Pdfs';
