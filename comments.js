(() => {
  "use strict";

  const config = window.RETREAT_CONFIG || {};
  const TABLE = "retreat_comments";
  const ORGANIZERS_TABLE = "retreat_comment_organizers";
  const MAX_COMMENTS = 100;
  const COOLDOWN_MS = 20_000;
  const FORM_STARTED_AT = Date.now();
  const get = (id) => document.getElementById(id);
  const form = get("comment-form");
  const nameInput = get("comment-name");
  const commentInput = get("comment-text");
  const submitButton = get("comment-submit");
  const formStatus = get("comment-form-status");
  const feedStatus = get("comments-status");
  const commentList = get("comment-list");
  const organizerForm = get("organizer-form");
  const organizerStatus = get("organizer-status");
  const signInButton = get("organizer-sign-in");
  const signOutButton = get("organizer-sign-out");
  const refreshButton = get("comments-refresh");
  const honeypot = get("comment-website");
  let client = null;
  let signedInUser = null;
  let isOrganizer = false;
  let comments = [];

  function status(element, message, state = "") {
    element.textContent = message;
    if (state) element.dataset.state = state;
    else delete element.dataset.state;
  }

  function setBusy(button, busy, idleText, busyText) {
    button.disabled = busy;
    button.textContent = busy ? busyText : idleText;
  }

  function renderComments(rows) {
    comments = rows;
    commentList.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("li");
      empty.className = "comment-empty";
      empty.textContent = "No comments yet. Be the first to leave a kind note.";
      commentList.append(empty);
      return;
    }

    for (const row of rows) {
      const item = document.createElement("li");
      item.className = "comment-card";

      const header = document.createElement("div");
      header.className = "comment-card-header";
      const author = document.createElement("span");
      author.className = "comment-author";
      author.textContent = row.display_name;
      const date = document.createElement("time");
      date.className = "comment-date";
      date.dateTime = row.created_at;
      const timestamp = new Date(row.created_at);
      date.textContent = Number.isNaN(timestamp.getTime())
        ? "Date unavailable"
        : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(timestamp);
      header.append(author, date);

      const body = document.createElement("p");
      body.className = "comment-body";
      body.textContent = row.comment_text;
      item.append(header, body);

      if (isOrganizer) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "button button-outline comment-delete";
        remove.textContent = "Delete comment";
        remove.setAttribute("aria-label", `Delete comment by ${row.display_name}`);
        remove.addEventListener("click", () => deleteComment(row));
        item.append(remove);
      }
      commentList.append(item);
    }
  }

  async function loadComments() {
    if (!client) return;
    refreshButton.disabled = true;
    status(feedStatus, "Loading comments…");
    try {
      const { data, error } = await client
        .from(TABLE)
        .select("id, display_name, comment_text, created_at")
        .order("created_at", { ascending: false })
        .limit(MAX_COMMENTS);
      if (error) throw error;
      renderComments(data || []);
      status(feedStatus, data?.length ? `Showing ${data.length} recent ${data.length === 1 ? "comment" : "comments"}.` : "");
    } catch (error) {
      status(feedStatus, "Comments could not be loaded. Confirm the SQL setup and Supabase connection, then refresh.", "error");
      console.error("Comment loading failed:", error.message);
    } finally {
      refreshButton.disabled = false;
    }
  }

  async function checkOrganizer(user) {
    signedInUser = user || null;
    isOrganizer = false;
    organizerForm.hidden = Boolean(user);
    signOutButton.hidden = !user;

    if (!user) {
      status(organizerStatus, "Not signed in.");
      renderComments(comments);
      return;
    }

    status(organizerStatus, "Checking organizer access…");
    try {
      const { data, error } = await client
        .from(ORGANIZERS_TABLE)
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      isOrganizer = Boolean(data);
      status(
        organizerStatus,
        isOrganizer ? "Organizer access verified. Delete controls are enabled." : "This account is signed in but is not authorized to moderate comments.",
        isOrganizer ? "success" : "error"
      );
    } catch (error) {
      status(organizerStatus, "Could not verify organizer access. Check the organizer SQL policy.", "error");
      console.error("Organizer access check failed:", error.message);
    }
    renderComments(comments);
  }

  async function deleteComment(row) {
    if (!client || !signedInUser || !isOrganizer) return;
    if (!window.confirm(`Delete the comment from ${row.display_name}? This cannot be undone.`)) return;
    status(feedStatus, "Deleting comment…");
    try {
      const { error } = await client.from(TABLE).delete().eq("id", row.id);
      if (error) throw error;
      status(feedStatus, "Comment deleted.", "success");
      await loadComments();
    } catch (error) {
      status(feedStatus, "The comment was not deleted. Your organizer access may have changed.", "error");
      console.error("Comment deletion failed:", error.message);
    }
  }

  function updateCounter() {
    get("comment-char-count").textContent = `${commentInput.value.length} / 800`;
  }

  function showFormError(message, input = null) {
    status(formStatus, message, "error");
    if (input) {
      input.setAttribute("aria-invalid", "true");
      input.focus();
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    if (!client) {
      status(formStatus, "Comments are not connected yet. Please try again later.", "error");
      return;
    }

    const displayName = nameInput.value.trim();
    const commentText = commentInput.value.trim();
    nameInput.removeAttribute("aria-invalid");
    commentInput.removeAttribute("aria-invalid");
    if (honeypot.value) return showFormError("The comment could not be submitted. Please refresh and try again.");
    if (Date.now() - FORM_STARTED_AT < 2000) return showFormError("Please take a moment to review your comment, then submit again.");
    if (!displayName || displayName.length > 50) return showFormError("Enter a display name between 1 and 50 characters.", nameInput);
    if (commentText.length < 2 || commentText.length > 800) return showFormError("Comments must be between 2 and 800 characters.", commentInput);

    try {
      const lastSubmitted = Number(window.localStorage.getItem("otm-comment-last-submitted") || 0);
      const waitSeconds = Math.ceil((COOLDOWN_MS - (Date.now() - lastSubmitted)) / 1000);
      if (lastSubmitted && waitSeconds > 0) return showFormError(`Please wait ${waitSeconds} seconds before posting another comment.`);
    } catch { /* storage may be unavailable; database permissions still apply */ }

    setBusy(submitButton, true, "Post comment", "Posting…");
    status(formStatus, "Posting your comment…");
    try {
      const { error } = await client.from(TABLE).insert({ display_name: displayName, comment_text: commentText });
      if (error) throw error;
      try { window.localStorage.setItem("otm-comment-last-submitted", String(Date.now())); } catch { /* optional browser-side cooldown */ }
      form.reset();
      updateCounter();
      status(formStatus, "Your comment is now public. Thank you for sharing.", "success");
      await loadComments();
    } catch (error) {
      status(formStatus, "Your comment could not be posted. Check your connection and try again.", "error");
      console.error("Comment submission failed:", error.message);
    } finally {
      setBusy(submitButton, false, "Post comment", "Posting…");
    }
  }

  async function signIn(event) {
    event.preventDefault();
    if (!client) return status(organizerStatus, "Supabase is not configured yet.", "error");
    const email = get("organizer-email").value.trim();
    const password = get("organizer-password").value;
    signInButton.disabled = true;
    signInButton.textContent = "Signing in…";
    status(organizerStatus, "Signing in…");
    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      get("organizer-password").value = "";
      status(organizerStatus, "Signed in. Verifying organizer access…");
    } catch (error) {
      status(organizerStatus, "Sign-in failed. Check your credentials and try again.", "error");
      console.error("Organizer sign-in failed:", error.message);
    } finally {
      signInButton.disabled = false;
      signInButton.textContent = "Sign in";
    }
  }

  async function signOut() {
    signOutButton.disabled = true;
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
      status(organizerStatus, "Signed out.");
    } catch (error) {
      status(organizerStatus, "Could not sign out. Please try again.", "error");
      console.error("Organizer sign-out failed:", error.message);
    } finally {
      signOutButton.disabled = false;
    }
  }

  commentInput.addEventListener("input", updateCounter);
  form.addEventListener("submit", submitComment);
  organizerForm.addEventListener("submit", signIn);
  signOutButton.addEventListener("click", signOut);
  refreshButton.addEventListener("click", loadComments);
  updateCounter();

  if (!config.supabaseUrl || !config.supabasePublishableKey) {
    submitButton.disabled = true;
    signInButton.disabled = true;
    refreshButton.disabled = true;
    status(feedStatus, "Comments need the Supabase project URL, publishable key, and database setup.", "error");
    status(formStatus, "Comments are not connected yet.");
    return;
  }
  if (!window.supabase?.createClient) {
    submitButton.disabled = true;
    signInButton.disabled = true;
    refreshButton.disabled = true;
    status(feedStatus, "The Supabase client library did not load. Check your internet connection and refresh.", "error");
    status(formStatus, "Comments are temporarily unavailable.", "error");
    return;
  }

  client = window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
  });

  client.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => { void checkOrganizer(session?.user || null); }, 0);
  });

  void loadComments();
  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      status(organizerStatus, "Could not restore the organizer session.", "error");
      return;
    }
    void checkOrganizer(data.session?.user || null);
  });
})();
