import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/AuthContext";
import Home from "./Home";

// Home (and its children) talk to Supabase on mount: auth state, session,
// game invitations and the Hall of Fame. These tests must never hit the
// network, so the client is replaced with a stub whose query builder is
// chainable and resolves to empty results.
vi.mock("@/integrations/supabase/client", () => {
  const emptyResult = { data: [], error: null };
  const makeQuery = (): unknown => {
    const target: Record<string, unknown> = {};
    return new Proxy(target, {
      get(_t, prop) {
        if (prop === "then") {
          return (resolve: (value: unknown) => void) => resolve(emptyResult);
        }
        if (prop === "maybeSingle" || prop === "single") {
          return async () => ({ data: null, error: null });
        }
        return () => makeQuery();
      },
    });
  };
  return {
    supabase: {
      auth: {
        onAuthStateChange: () => ({
          data: { subscription: { unsubscribe: () => {} } },
        }),
        getSession: async () => ({ data: { session: null } }),
        getUser: async () => ({ data: { user: null } }),
        signInWithPassword: async () => ({ data: {}, error: null }),
        signUp: async () => ({ data: {}, error: null }),
        signOut: async () => ({ error: null }),
      },
      from: () => makeQuery(),
      channel: () => ({
        on: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }),
        subscribe: () => ({ unsubscribe: () => {} }),
        unsubscribe: () => {},
      }),
      removeChannel: () => {},
    },
  };
});

const GAMES = [
  "Sudoku",
  "Tetris",
  "Quiz",
  "Memory",
  "Math Game",
  "Emoji Match",
  "Word Scramble",
  "Balloon Pop",
  "Snake",
  "Typing Speed",
  "Color Match",
  "Whack-a-Mole",
  "Simon Says",
];

function renderHome() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Home />
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe("Home", () => {
  it("renders the Next Please! heading", () => {
    renderHome();
    expect(
      screen.getByRole("heading", { level: 2, name: "Next Please!" }),
    ).toBeInTheDocument();
  });

  it("lists all 13 games with a Play Now button each", () => {
    renderHome();
    // Titles also appear in the infinite-challenge feed, so assert each
    // one appears at least once rather than exactly once.
    for (const title of GAMES) {
      expect(screen.getAllByText(title).length).toBeGreaterThanOrEqual(1);
    }
    expect(screen.getAllByRole("button", { name: /play now/i })).toHaveLength(
      GAMES.length,
    );
  });
});
