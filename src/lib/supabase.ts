import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://idmtsbeuyhucplsxfeal.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Ijg0NThmODlmLTY0MTctNGZhYi05YTE5LWYxMjUxMzAzNTkxYSJ9.eyJwcm9qZWN0SWQiOiJpZG10c2JldXlodWNwbHN4ZmVhbCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzk3MjI0MTY4LCJleHAiOjIxMTI1ODQxNjgsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.zRuZjnEns4wcU7C3d-H_20hr6TrxOTjztq9iTngPIfo';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };