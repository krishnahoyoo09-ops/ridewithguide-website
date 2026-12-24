/* Login for Ride with Guide. Paste your two Supabase values here (public key only). */
const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
const SUPABASE_KEY = "YOUR-ANON-PUBLIC-KEY";

(function () {
  const $ = id => document.getElementById(id);
  const say = t => { if ($("am")) $("am").textContent = t; };
  if (!window.supabase || SUPABASE_URL.includes("YOUR-PROJECT")) {
    say("Login is not set up yet. Please book on WhatsApp.");
    if ($("af")) $("af").onsubmit = e => e.preventDefault();
    return;
  }
  const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const link = $("al");
  let user = null;

  db.auth.onAuthStateChange((_e, session) => {
    user = session && session.user;
    if (link) link.textContent = user ? "Log out" : "Log in";
    if (user && $("be") && !$("be").value) $("be").value = user.email;   /* prefill booking form */
    if ($("af")) {
      $("af").hidden = !!user; $("out").hidden = !user;
      if (user) say("You are logged in as " + user.email);
    }
  });

  if (link) link.addEventListener("click", e => {
    if (!user) return;
    e.preventDefault(); db.auth.signOut();
  });
  if ($("out")) $("out").onclick = async () => { await db.auth.signOut(); say(""); };
  if ($("af")) $("af").onsubmit = async e => {
    e.preventDefault();
    const c = { email: $("ae").value.trim(), password: $("ap").value };
    const signup = e.submitter && e.submitter.value === "signup";
    say("Please wait…");
    const { data, error } = signup
      ? await db.auth.signUp({ ...c, options: { emailRedirectTo: new URL("login.html", location.href).href } })
      : await db.auth.signInWithPassword(c);
    if (error) say(error.message);
    else if (data.session) location.href = "index.html";
    else say("Check your email to confirm your account.");
  };
})();
