/**
 * EBS Ordering — Bulk User Creation Script
 * =========================================
 * Creates (or updates if already existing) all sales-manager accounts
 * in Supabase Auth and syncs their profiles table row.
 *
 * Usage:
 *   npm run create:users
 *
 * Requirements:
 *   .env.local must contain SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from '@supabase/supabase-js';
import { config }        from 'dotenv';

// Fallback: load .env.local if env vars not already set
config({ path: '.env.local', override: false });

const SUPABASE_URL     = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('\n❌  Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  console.error('   Copy .env.example → .env.local and fill in your credentials.\n');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ─── User list ────────────────────────────────────────────────────────────────
const USERS = [
  { email: 'sharm@egyptbakerystores.com',       password: 'Maher##12345',   name: 'Maher Samy',       salesperson_code: 'Sharm Elshaik',     role: 'sales_manager' },
  { email: 'sales@egyptbakerystores.com',        password: 'Essam##12345',   name: 'Essam Elgammal',   salesperson_code: 'Hurghada',           role: 'sales_manager' },
  { email: 'delta@egyptbakerystores.com',        password: 'Samy##12345',    name: 'Samy EL Naggar',   salesperson_code: 'Delta',              role: 'sales_manager' },
  { email: 'Hotels@egyptbakerystores.com',       password: 'Abdalla##12345', name: 'Abdalla Hussen',   salesperson_code: 'Hotels',             role: 'sales_manager' },
  { email: 'atawab@egyptbakerystores.com',       password: 'Ahmed##12345',   name: 'Ahmed AbdelTawab', salesperson_code: 'Hurghada',           role: 'sales_manager' },
  { email: 'alexandria@egyptbakerystores.com',   password: 'Ahmed##12345',   name: 'Ahmed Gaber',      salesperson_code: 'alex',               role: 'sales_manager' },
  { email: 'Amr.mohamed@egyptbakerystores.com',  password: 'Amr##12345',     name: 'Amr Mohamed',      salesperson_code: 'Sales support',      role: 'sales_manager' },
  { email: 'k.soliman@egyptbakerystores.com',    password: 'Kareem##12345',  name: 'Kareem Soliman',   salesperson_code: 'Amricana',           role: 'sales_manager' },
  { email: 'hurghada@egyptbakerystores.com',     password: 'MB##12345',      name: 'Mahmoud Barakat',  salesperson_code: 'Hurghada',           role: 'sales_manager' },
  { email: 'm.hassan@egyptbakerystores.com',     password: 'Mostafa##12345', name: 'Mostafa Hassan',   salesperson_code: 'alex',               role: 'sales_manager' },
  { email: 'noha.ehab@egyptbakerystores.com',    password: 'Noha##12345',    name: 'Noha Ehab',        salesperson_code: 'Cafee & Resturant',  role: 'sales_manager' },
  { email: 'r.wageh@egyptbakerystores.com',      password: 'Ramy##12345',    name: 'Ramy Wageh',       salesperson_code: 'Grace cairo',        role: 'sales_manager' },
  { email: 'admin@egyptbakerystores.com',        password: 'Care##12345',    name: 'Customer Care',    salesperson_code: 'Home Sales',         role: 'sales_manager' },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function upsertProfile(userId, { name, salesperson_code, role }) {
  const { error } = await supabase
    .from('profiles')
    .upsert(
      { id: userId, full_name: name, salesperson_code, role, is_active: true, updated_at: new Date().toISOString() },
      { onConflict: 'id' }
    );
  if (error) throw new Error(`Profile upsert failed: ${error.message}`);
}

async function getAllAuthUsers() {
  // Fetch up to 1 000 users (enough for this project)
  const { data, error } = await supabase.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw new Error(`Could not list auth users: ${error.message}`);
  return data.users;
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n════════════════════════════════════════════════════');
  console.log('  EBS Ordering — Bulk User Creation');
  console.log('════════════════════════════════════════════════════');
  console.log(`  Users to process : ${USERS.length}`);
  console.log(`  Project URL      : ${SUPABASE_URL}\n`);

  // Pre-fetch existing auth users to avoid repeated list calls
  console.log('🔍  Loading existing auth users…');
  let existingUsers;
  try {
    existingUsers = await getAllAuthUsers();
  } catch (err) {
    console.error(`\n❌  ${err.message}`);
    process.exit(1);
  }

  const existingByEmail = new Map(
    existingUsers.map(u => [u.email?.toLowerCase(), u])
  );
  console.log(`   Found ${existingUsers.length} existing user(s) in Auth.\n`);

  const COL = 46;
  let created = 0, updated = 0, failed = 0;

  for (const user of USERS) {
    const { email, password, name, salesperson_code, role } = user;
    process.stdout.write(`  ${email.padEnd(COL)} → `);

    try {
      const existing = existingByEmail.get(email.toLowerCase());

      if (!existing) {
        // ── Create new auth user ──────────────────────────────────────────
        const { data, error } = await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { full_name: name },
        });
        if (error) throw new Error(error.message);

        await upsertProfile(data.user.id, { name, salesperson_code, role });
        console.log('✅  Created');
        created++;

      } else {
        // ── Update existing user (password + profile) ────────────────────
        const { error: updErr } = await supabase.auth.admin.updateUserById(existing.id, {
          password,
          user_metadata: { full_name: name },
          email_confirm: true,
        });
        if (updErr) throw new Error(updErr.message);

        await upsertProfile(existing.id, { name, salesperson_code, role });
        console.log('🔄  Updated (already existed)');
        updated++;
      }

    } catch (err) {
      console.log(`❌  FAILED — ${err.message}`);
      failed++;
    }
  }

  console.log('\n════════════════════════════════════════════════════');
  console.log(`  ✅  Created  : ${created}`);
  console.log(`  🔄  Updated  : ${updated}`);
  console.log(`  ❌  Failed   : ${failed}`);
  console.log('════════════════════════════════════════════════════\n');

  if (failed > 0) process.exit(1);
}

main();
