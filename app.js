const SUPABASE_URL = "https://qdiwshqxbcfywaucogxf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_NDsbMPK-qQWfusJxa1kyUA_lw_uxm21";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const SAMPLE_TEXT = `Artificial intelligence is rapidly transforming modern education by enabling personalized learning experiences at scale. Instead of relying on a one-size-fits-all curriculum, adaptive platforms can analyze a student's strengths, misconceptions, and pace in real time, recommending targeted exercises and explanations. Meanwhile, generative AI tools help educators draft lesson plans, create practice quizzes, and provide timely feedback on written assignments. However, researchers emphasize that AI works best as a supportive co-pilot rather than a replacement for human teachers. Ethical guardrails—including data privacy, algorithmic transparency, and academic integrity policies—remain essential to ensure equitable access and trustworthy outcomes across diverse classrooms.`;

const state = {
  authMode: "login",
  selectedLength: "short",
  historyFilter: "all",
  searchQuery: "",
  user: null,
  summaries: [],
  activeSummaryId: null,
  currentSummaryText: "",
};

const els = {
  authSection: document.getElementById("authSection"),
  workspaceSection: document.getElementById("workspaceSection"),
  userControls: document.getElementById("userControls"),
  userEmail: document.getElementById("userEmail"),
  logoutBtn: document.getElementById("logoutBtn"),
  loginTab: document.getElementById("loginTab"),
  registerTab: document.getElementById("registerTab"),
  authForm: document.getElementById("authForm"),
  authEmail: document.getElementById("authEmail"),
  authPassword: document.getElementById("authPassword"),
  authMessage: document.getElementById("authMessage"),
  authSubmitBtn: document.getElementById("authSubmitBtn"),
  authSubmitLabel: document.getElementById("authSubmitLabel"),
  sourceText: document.getElementById("sourceText"),
  wordCount: document.getElementById("wordCount"),
  charCount: document.getElementById("charCount"),
  sampleBtn: document.getElementById("sampleBtn"),
  clearBtn: document.getElementById("clearBtn"),
  lengthOptions: document.querySelectorAll(".length-option"),
  generateBtn: document.getElementById("generateBtn"),
  generateSpinner: document.getElementById("generateSpinner"),
  generateLabel: document.getElementById("generateLabel"),
  workspaceError: document.getElementById("workspaceError"),
  outputCard: document.getElementById("outputCard"),
  outputLengthBadge: document.getElementById("outputLengthBadge"),
  outputStatsBadge: document.getElementById("outputStatsBadge"),
  outputTitle: document.getElementById("outputTitle"),
  outputBody: document.getElementById("outputBody"),
  copyBtn: document.getElementById("copyBtn"),
  copyBtnLabel: document.getElementById("copyBtnLabel"),
  historyCountLabel: document.getElementById("historyCountLabel"),
  refreshHistoryBtn: document.getElementById("refreshHistoryBtn"),
  historySearch: document.getElementById("historySearch"),
  filterPills: document.querySelectorAll(".pill"),
  historyList: document.getElementById("historyList"),
  toast: document.getElementById("toast"),
};

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatInlineMarkdown(escapedLine) {
  return escapedLine.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function renderSummaryMarkdown(rawText) {
  const lines = rawText.split(/\r?\n/);
  const blocks = [];
  let listItems = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push(`<ul>${listItems.join("")}</ul>`);
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (/^#{1,4}\s+/.test(line)) {
      flushList();
      const heading = escapeHtml(line.replace(/^#{1,4}\s+/, ""));
      blocks.push(`<h4>${formatInlineMarkdown(heading)}</h4>`);
    } else if (/^[-*•]\s+/.test(line)) {
      const item = escapeHtml(line.replace(/^[-*•]\s+/, ""));
      listItems.push(`<li>${formatInlineMarkdown(item)}</li>`);
    } else {
      flushList();
      blocks.push(`<p>${formatInlineMarkdown(escapeHtml(line))}</p>`);
    }
  }

  flushList();
  return blocks.join("");
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    els.toast.classList.add("hidden");
  }, 2600);
}

function setAuthMessage(message, type = "error") {
  if (!message) {
    els.authMessage.classList.add("hidden");
    els.authMessage.textContent = "";
    return;
  }
  els.authMessage.textContent = message;
  els.authMessage.className = `alert ${type === "success" ? "alert-success" : "alert-error"}`;
}

function setWorkspaceError(message) {
  if (!message) {
    els.workspaceError.classList.add("hidden");
    els.workspaceError.textContent = "";
    return;
  }
  els.workspaceError.textContent = message;
  els.workspaceError.classList.remove("hidden");
}

function updateTextStats() {
  const val = els.sourceText.value;
  els.wordCount.textContent = `${countWords(val)} words`;
  els.charCount.textContent = `${val.length.toLocaleString()} / 60,000 chars`;
}

function setAuthMode(mode) {
  state.authMode = mode;
  const isLogin = mode === "login";
  els.loginTab.classList.toggle("active", isLogin);
  els.registerTab.classList.toggle("active", !isLogin);
  els.loginTab.setAttribute("aria-selected", String(isLogin));
  els.registerTab.setAttribute("aria-selected", String(!isLogin));
  els.authSubmitLabel.textContent = isLogin ? "Sign In" : "Create Account";
  els.authPassword.setAttribute("autocomplete", isLogin ? "current-password" : "new-password");
  setAuthMessage("");
}

function setSelectedLength(length) {
  state.selectedLength = length;
  els.lengthOptions.forEach((btn) => {
    const isActive = btn.dataset.length === length;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-checked", String(isActive));
  });
}

function displaySummaryOutput({ title, summary, length, wordCountOriginal, wordCountSummary }) {
  state.currentSummaryText = summary;
  els.outputTitle.textContent = title;
  els.outputBody.innerHTML = renderSummaryMarkdown(summary);
  els.outputLengthBadge.textContent = length;

  const orig = wordCountOriginal || countWords(els.sourceText.value);
  const summ = wordCountSummary || countWords(summary);
  const reduction = orig > 0 ? Math.max(0, Math.round((1 - summ / orig) * 100)) : 0;
  els.outputStatsBadge.textContent = `${summ} words (${reduction}% shorter)`;
  els.outputCard.classList.remove("hidden");
}

function renderHistory() {
  const query = state.searchQuery.trim().toLowerCase();
  const filtered = state.summaries.filter((item) => {
    const matchesLength = state.historyFilter === "all" || item.summary_length === state.historyFilter;
    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.summary_text.toLowerCase().includes(query) ||
      item.original_text.toLowerCase().includes(query);
    return matchesLength && matchesQuery;
  });

  els.historyCountLabel.textContent = `${state.summaries.length} saved ${state.summaries.length === 1 ? "summary" : "summaries"}`;

  if (filtered.length === 0) {
    els.historyList.innerHTML = `<div class="empty-state">${
      state.summaries.length === 0
        ? "No summaries yet. Generate your first summary to see it here."
        : "No summaries match your current filter."
    }</div>`;
    return;
  }

  els.historyList.innerHTML = "";
  for (const item of filtered) {
    const card = document.createElement("div");
    card.className = `history-item${item.id === state.activeSummaryId ? " active" : ""}`;
    card.dataset.id = item.id;

    const dateStr = new Date(item.created_at).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });

    card.innerHTML = `
      <div class="history-item-top">
        <h3 class="history-item-title">${escapeHtml(item.title)}</h3>
        <span class="badge badge-indigo">${escapeHtml(item.summary_length)}</span>
      </div>
      <p class="history-item-preview">${escapeHtml(item.summary_text)}</p>
      <div class="history-item-footer">
        <span>${dateStr} • ${item.word_count_summary} words</span>
        <button type="button" class="delete-btn" data-delete-id="${item.id}" aria-label="Delete summary">Delete</button>
      </div>
    `;

    card.addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-delete-id]");
      if (delBtn) {
        e.stopPropagation();
        deleteSummary(item.id);
        return;
      }
      loadHistoryItem(item);
    });

    els.historyList.appendChild(card);
  }
}

function loadHistoryItem(item) {
  state.activeSummaryId = item.id;
  els.sourceText.value = item.original_text;
  updateTextStats();
  setSelectedLength(item.summary_length);
  displaySummaryOutput({
    title: item.title,
    summary: item.summary_text,
    length: item.summary_length,
    wordCountOriginal: item.word_count_original,
    wordCountSummary: item.word_count_summary,
  });
  setWorkspaceError("");
  renderHistory();
}

async function fetchHistory() {
  if (!state.user) return;
  const { data, error } = await supabaseClient
    .from("content_summaries")
    .select("id, title, original_text, summary_text, summary_length, word_count_original, word_count_summary, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    showToast("Could not load summary history.");
    return;
  }

  state.summaries = data || [];
  renderHistory();
}

async function deleteSummary(id) {
  const { error } = await supabaseClient
    .from("content_summaries")
    .delete()
    .eq("id", id);

  if (error) {
    showToast("Failed to delete summary.");
    return;
  }

  state.summaries = state.summaries.filter((s) => s.id !== id);
  if (state.activeSummaryId === id) {
    state.activeSummaryId = null;
  }
  renderHistory();
  showToast("Summary deleted.");
}

async function handleGenerateSummary() {
  setWorkspaceError("");
  const text = els.sourceText.value.trim();

  if (text.length < 15) {
    setWorkspaceError("Please enter at least 15 characters of text to summarize.");
    return;
  }

  els.generateBtn.disabled = true;
  els.generateSpinner.classList.remove("hidden");
  els.generateLabel.textContent = "Summarizing...";

  try {
    const { data, error } = await supabaseClient.functions.invoke("summarize-content", {
      body: {
        text,
        length: state.selectedLength,
      },
    });

    if (error) {
      let detail = error.message || "Edge Function request failed.";
      if (error.context && typeof error.context.json === "function") {
        try {
          const errJson = await error.context.json();
          if (errJson?.error) detail = errJson.error;
        } catch {
          // ignore JSON parse failure
        }
      }
      throw new Error(detail);
    }

    if (!data || data.error) {
      throw new Error(data?.error || "Unexpected response from Gemini AI.");
    }

    const record = {
      user_id: state.user.id,
      title: data.title,
      original_text: text,
      summary_text: data.summary,
      summary_length: state.selectedLength,
      word_count_original: data.wordCountOriginal ?? countWords(text),
      word_count_summary: data.wordCountSummary ?? countWords(data.summary),
    };

    const { data: inserted, error: insertError } = await supabaseClient
      .from("content_summaries")
      .insert(record)
      .select()
      .single();

    if (insertError) {
      showToast("Summary generated, but failed to save to history.");
    } else if (inserted) {
      state.summaries.unshift(inserted);
      state.activeSummaryId = inserted.id;
      renderHistory();
    }

    displaySummaryOutput({
      title: data.title,
      summary: data.summary,
      length: state.selectedLength,
      wordCountOriginal: record.word_count_original,
      wordCountSummary: record.word_count_summary,
    });
    showToast("Summary generated!");
  } catch (err) {
    setWorkspaceError(err.message || "Failed to generate summary.");
  } finally {
    els.generateBtn.disabled = false;
    els.generateSpinner.classList.add("hidden");
    els.generateLabel.textContent = "Generate Summary";
  }
}

async function handleCopySummary() {
  if (!state.currentSummaryText) return;
  try {
    await navigator.clipboard.writeText(state.currentSummaryText);
    els.copyBtnLabel.textContent = "Copied!";
    showToast("Summary copied to clipboard.");
    setTimeout(() => {
      els.copyBtnLabel.textContent = "Copy Summary";
    }, 1800);
  } catch {
    showToast("Clipboard access denied.");
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  setAuthMessage("");

  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;

  if (!email || password.length < 6) {
    setAuthMessage("Please enter a valid email and a password of at least 6 characters.");
    return;
  }

  els.authSubmitBtn.disabled = true;
  els.authSubmitLabel.textContent = state.authMode === "login" ? "Signing In..." : "Creating Account...";

  try {
    if (state.authMode === "login") {
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } else {
      const { data, error } = await supabaseClient.auth.signUp({ email, password });
      if (error) throw error;
      if (data.user && !data.session) {
        setAuthMessage(
          "Account created! Check your email to confirm your address before signing in.",
          "success",
        );
      }
    }
  } catch (err) {
    setAuthMessage(err.message || "Authentication failed.");
  } finally {
    els.authSubmitBtn.disabled = false;
    els.authSubmitLabel.textContent = state.authMode === "login" ? "Sign In" : "Create Account";
  }
}

function updateAuthUI(session) {
  state.user = session?.user ?? null;
  const isLoggedIn = Boolean(state.user);

  els.authSection.classList.toggle("hidden", isLoggedIn);
  els.workspaceSection.classList.toggle("hidden", !isLoggedIn);
  els.userControls.classList.toggle("hidden", !isLoggedIn);

  if (isLoggedIn) {
    els.userEmail.textContent = state.user.email || "";
    fetchHistory();
  } else {
    state.summaries = [];
    state.activeSummaryId = null;
    state.currentSummaryText = "";
    els.outputCard.classList.add("hidden");
    renderHistory();
  }
}

// Event Listeners
els.loginTab.addEventListener("click", () => setAuthMode("login"));
els.registerTab.addEventListener("click", () => setAuthMode("register"));
els.authForm.addEventListener("submit", handleAuthSubmit);
els.logoutBtn.addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  showToast("Signed out.");
});

els.sourceText.addEventListener("input", updateTextStats);
els.sampleBtn.addEventListener("click", () => {
  els.sourceText.value = SAMPLE_TEXT;
  updateTextStats();
  setWorkspaceError("");
});
els.clearBtn.addEventListener("click", () => {
  els.sourceText.value = "";
  updateTextStats();
  setWorkspaceError("");
  els.outputCard.classList.add("hidden");
  state.activeSummaryId = null;
  renderHistory();
});

els.lengthOptions.forEach((btn) => {
  btn.addEventListener("click", () => setSelectedLength(btn.dataset.length));
});

els.generateBtn.addEventListener("click", handleGenerateSummary);
els.copyBtn.addEventListener("click", handleCopySummary);
els.refreshHistoryBtn.addEventListener("click", fetchHistory);

els.historySearch.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderHistory();
});

els.filterPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    state.historyFilter = pill.dataset.filter;
    els.filterPills.forEach((p) => p.classList.toggle("active", p === pill));
    renderHistory();
  });
});

// Initialize session
supabaseClient.auth.onAuthStateChange((_event, session) => {
  updateAuthUI(session);
});

supabaseClient.auth.getSession().then(({ data: { session } }) => {
  updateAuthUI(session);
});
